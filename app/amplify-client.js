"use client";

// Real AWS Amplify Gen2 login and cloud courses, guarded.
// Before backend deploy there is no amplify_outputs.json, so this returns
// null and EchoClass keeps current demo login and phone saved courses.
// After pipeline deploy generates amplify_outputs.json, real auth turns on.
let outputs = null;
try {
  // eslint-disable-next-line global-require
  outputs = require("../amplify_outputs.json");
} catch {
  outputs = null;
}

export const amplifyReady = Boolean(outputs?.auth?.user_pool_id && outputs?.data?.url);

let configured = false;
let dataClient = null;

async function ensureConfigured() {
  if (!amplifyReady) return false;
  if (!configured) {
    const { Amplify } = await import("aws-amplify");
    Amplify.configure(outputs, { ssr: true });
    configured = true;
  }
  return true;
}

async function getDataClient() {
  if (!(await ensureConfigured())) return null;
  if (!dataClient) {
    const { generateClient } = await import("aws-amplify/data");
    dataClient = generateClient();
  }
  return dataClient;
}

export async function cloudSignUp(name, email, password) {
  if (!(await ensureConfigured())) return { fallback: true };
  const { signUp } = await import("aws-amplify/auth");
  const result = await signUp({
    username: email,
    password,
    options: { userAttributes: { email, name: name || undefined } },
  });
  return { fallback: false, nextStep: result.nextStep?.signUpStep };
}

export async function cloudConfirmSignUp(email, code) {
  if (!(await ensureConfigured())) return { fallback: true };
  const { confirmSignUp } = await import("aws-amplify/auth");
  const result = await confirmSignUp({ username: email, confirmationCode: code });
  return { fallback: false, nextStep: result.nextStep?.signUpStep };
}

export async function cloudSignIn(email, password) {
  if (!(await ensureConfigured())) return { fallback: true };
  const { signIn, getCurrentUser, fetchUserAttributes } = await import("aws-amplify/auth");
  const result = await signIn({ username: email, password });
  if (result.nextStep?.signInStep !== "DONE") {
    return { fallback: false, nextStep: result.nextStep?.signInStep };
  }
  const user = await getCurrentUser();
  let attrs = {};
  try { attrs = await fetchUserAttributes(); } catch {}
  return { fallback: false, nextStep: "DONE", user: { name: attrs.name || "", email: attrs.email || email, userId: user.userId } };
}

export async function cloudSignOut() {
  if (!(await ensureConfigured())) return;
  const { signOut } = await import("aws-amplify/auth");
  await signOut();
}

export async function cloudCurrentUser() {
  if (!(await ensureConfigured())) return null;
  try {
    const { getCurrentUser, fetchUserAttributes } = await import("aws-amplify/auth");
    const user = await getCurrentUser();
    let attrs = {};
    try { attrs = await fetchUserAttributes(); } catch {}
    return { name: attrs.name || "", email: attrs.email || user.signInDetails?.loginId || "", userId: user.userId };
  } catch {
    return null;
  }
}

export async function cloudListCourses() {
  const client = await getDataClient();
  if (!client) return null;
  const { data, errors } = await client.models.Course.list();
  if (errors?.length) throw new Error(errors[0].message || "Cloud course list failed");
  return (data || []).map((row) => {
    let courseData = null;
    try { courseData = typeof row.courseJson === "string" ? JSON.parse(row.courseJson) : row.courseJson; } catch {}
    return {
      id: courseData?.id || row.id,
      cloudId: row.id,
      title: row.title,
      course: row.courseName || courseData?.course || row.title,
      level: row.level || courseData?.level || "Exam",
      createdAt: row.createdAt ? Date.parse(row.createdAt) : Date.now(),
      courseData,
    };
  }).filter((record) => record.courseData?.lessons?.length);
}

export async function cloudCreateCourse(record) {
  const client = await getDataClient();
  if (!client) return null;
  const { data, errors } = await client.models.Course.create({
    title: record.title,
    courseName: record.course,
    level: record.level,
    courseJson: JSON.stringify(record.courseData),
  });
  if (errors?.length) throw new Error(errors[0].message || "Cloud course save failed");
  return data;
}

// Lesson 1 first: each finished lesson is saved to the cloud course as it
// is prepared, so a refresh never regenerates or re-burns free quota.
export async function cloudUpdateCourse(cloudId, record) {
  const client = await getDataClient();
  if (!client || !cloudId) return null;
  const { data, errors } = await client.models.Course.update({
    id: cloudId,
    title: record.title,
    courseName: record.course,
    level: record.level,
    courseJson: JSON.stringify(record.courseData),
  });
  if (errors?.length) throw new Error(errors[0].message || "Cloud course update failed");
  return data;
}

export async function cloudDeleteCourse(cloudId) {
  const client = await getDataClient();
  if (!client || !cloudId) return null;
  const { data, errors } = await client.models.Course.delete({ id: cloudId });
  if (errors?.length) throw new Error(errors[0].message || "Cloud course delete failed");
  return data;
}
