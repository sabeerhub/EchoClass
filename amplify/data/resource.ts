import { type ClientSchema, a, defineData } from '@aws-amplify/backend';

const schema = a.schema({
  Course: a
    .model({
      title: a.string().required(),
      courseName: a.string(),
      level: a.string(),
      courseJson: a.json().required(),
      owner: a.string(),
    })
    .authorization((allow) => [allow.owner()]),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: { defaultAuthorizationMode: 'userPool' },
});
