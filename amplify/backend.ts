import { defineBackend } from '@aws-amplify/backend';
import { Aspects, type IAspect } from 'aws-cdk-lib';
import { CfnFunction } from 'aws-cdk-lib/aws-lambda';
import type { IConstruct } from 'constructs';
import { auth } from './auth/resource';
import { data } from './data/resource';

const backend = defineBackend({ auth, data });

// EchoClass courses are private. No guest identities.
const { cfnIdentityPool } = backend.auth.resources.cfnResources;
cfnIdentityPool.allowUnauthenticatedIdentities = false;

// This AWS account caps Lambda memory at 512 MB. CDK bucket deployment
// defaults above that, so cap every backend Lambda before synthesis ends.
class CapLambdaMemory implements IAspect {
  visit(node: IConstruct): void {
    if (node instanceof CfnFunction) {
      if (node.memorySize === undefined || node.memorySize > 512) {
        node.memorySize = 512;
      }
    }
  }
}

Aspects.of(backend.stack).add(new CapLambdaMemory());
