// Run against a running development server using a test database and an existing admin.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
const base = process.env.TEST_BASE_URL || 'http://localhost:3000';
const email = process.env.TEST_ADMIN_EMAIL;
const password = process.env.TEST_ADMIN_PASSWORD;
if (!email || !password) throw new Error('Set TEST_ADMIN_EMAIL and TEST_ADMIN_PASSWORD in the terminal (do not commit them).');
async function request(path, method='GET', body, token) {
  const res = await fetch(base+path,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{})});
  return {status:res.status,data:await res.json()};
}
function expect(result,status) { assert.equal(result.status,status,JSON.stringify(result.data)); return result.data; }
const admin = expect(await request('/api/auth/signin','POST',{email,password}),200);
assert.equal(admin.user.role,'admin');
const token = admin.token;
const id = randomUUID();
const credentials = {name:'Assignment 3 smoke test',email:`smoke-${id}@example.com`,password:`Test-${id}`};
const cleanup=[];
try {
  const user=expect(await request('/api/users','POST',{...credentials,role:'admin'}),201);
  cleanup.push(['/api/users',user._id]); assert.equal(user.role,'user'); assert.equal(user.hashed_password,undefined);
  const signed=expect(await request('/api/auth/signin','POST',credentials),200); const regular=signed.token;
  expect(await request('/api/auth/me','GET',undefined,regular),200);
  expect(await request('/api/users','GET',undefined,regular),403);
  expect(await request(`/api/users/${user._id}`,'GET',undefined,regular),200);
  expect(await request(`/api/users/${user._id}`,'PUT',{name:'Blocked'},regular),403);
  expect(await request(`/api/users/${user._id}`,'PUT',{name:'Updated smoke test'},token),200);
  for (const path of ['/api/projects','/api/qualifications','/api/contacts']) {
    const body={firstname:'Test',lastname:'Record',email:credentials.email,...(path.endsWith('contacts')?{contactNumber:'555-0100',message:'Smoke test',ownerAccount:user._id}:{title:`Smoke test ${id}`,description:'Temporary',completion:'2026-01-01'})};
    expect(await request(path,'POST',body,regular),403);
    expect(await request(path,'GET'),401);
    const record=expect(await request(path,'POST',body,token),201); cleanup.push([path,record._id]);
    const records=expect(await request(path,'GET',undefined,regular),200); assert.ok(records.some(r=>r._id===record._id));
    expect(await request(`${path}/${record._id}`,'GET',undefined,regular),200);
    expect(await request(`${path}/${record._id}`,'PUT',{firstname:'Blocked'},regular),403);
    expect(await request(`${path}/${record._id}`,'DELETE',undefined,regular),403);
    const updated=expect(await request(`${path}/${record._id}`,'PUT',{firstname:'Updated'},token),200); assert.equal(updated.firstname,'Updated');
    if (!path.endsWith('contacts')) { const publicList=expect(await request(`${path}/public`),200); assert.equal(publicList.find(r=>r._id===record._id).email,undefined); }
    expect(await request(`${path}/${record._id}`,'DELETE',undefined,token),200); cleanup.pop();
  }
  expect(await request('/api/auth/signout'),200);
  expect(await request(`/api/users/${user._id}`,'DELETE',undefined,token),200); cleanup.pop();
  expect(await request('/api/auth/me','GET',undefined,regular),401);
  console.log('Live smoke test passed.');
} finally {
  for (const [path,id] of cleanup.reverse()) { try { await request(`${path}/${id}`,'DELETE',undefined,token); } catch { console.error('Could not clean up',path,id); } }
}
