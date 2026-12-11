// Uses a uniquely named database and deletes only users created by this run.
const { spawn } = require('child_process');
const crypto = require('crypto');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ quiet: true });
const uri = new URL(process.env.MONGO_URI);
uri.pathname = `/user_management_test_${crypto.randomBytes(8).toString('hex')}`;
const testUri = uri.toString();
const port = 19000 + Math.floor(Math.random() * 1000);
const child = spawn(process.execPath, ['index.js'], { env: { ...process.env, MONGO_URI: testUri, PORT: String(port) }, stdio: 'ignore' });
const password = 'Strong!Pass1';
const email = `test-${crypto.randomUUID()}@example.com`;
const base = { name: '  Test User  ', email, password, age: 20 };
const created = [];
let failures = 0;
function check(name, expected, actual, condition = true) {
    const pass = expected === actual && condition;
    console.log(`${pass ? 'PASS' : 'FAIL'} | ${name} | expected ${expected} | actual ${actual}`);
    if (!pass) failures++;
}
async function request(method, path, body, raw = false) {
    const options = { method, headers: {} };
    if (body !== undefined) { options.headers['content-type'] = 'application/json'; options.body = raw ? body : JSON.stringify(body); }
    const response = await fetch(`http://127.0.0.1:${port}${path}`, options);
    const data = await response.json();
    if (method === 'POST' && response.status === 201) created.push(data.data._id);
    const text = JSON.stringify(data);
    if (/"password"\s*:|"passwordHash"\s*:/.test(text) || text.includes(password) || text.includes('Changed!Pass1')) throw new Error('Password exposed');
    return { status: response.status, data };
}
async function main() {
    let ready = false;
    for (let i = 0; i < 60; i++) { if (child.exitCode !== null) break; try { await request('GET','/health'); ready = true; break; } catch { await new Promise(r => setTimeout(r, 500)); } }
    if (!ready) throw new Error('Test server unavailable');
    await mongoose.connect(testUri);
    const User = require('../models/userModel');
    const indexes = await User.collection.indexes();
    check('unique email index', true, indexes.some(i => i.unique && i.key.email === 1));
    let r = await request('GET','/api/users'); check('empty collection', 200, r.status, r.data.count === 0 && r.data.data.length === 0);
    r = await request('GET','/health'); check('1 health', 200, r.status, r.data.status === 'OK' && r.data.message === 'Server is running');
    r = await request('POST','/api/users',base); check('2 create default role',201,r.status,r.data.data?.role === 'USER'); const id = r.data.data?._id;
    let saved = await User.findById(id).select('+password').lean();
    check('stored fields, bcrypt, timestamps',true,!!saved && saved.name === 'Test User' && saved.email === email && saved.role === 'USER' && !!saved.createdAt && !!saved.updatedAt && saved.password !== password && await bcrypt.compare(password,saved.password));
    const oldHash = saved.password, oldTime = saved.updatedAt.getTime();
    const adminEmail = `admin-${crypto.randomUUID()}@example.com`;
    r = await request('POST','/api/users',{...base,email:adminEmail,role:'ADMIN'}); check('3 create admin',201,r.status,r.data.data?.role === 'ADMIN');
    const cases = [ ['4 invalid role',{role:'MANAGER'}], ['5 missing name',{name:undefined}], ['6 invalid email',{email:'bad'}], ['7 short password',{password:'Ab!1'}], ['8 no uppercase',{password:'lowercase!1'}], ['9 no lowercase',{password:'UPPERCASE!1'}], ['10 no special',{password:'Password123'}], ['11 age 17',{age:17}] ];
    for (const [name, change] of cases) { r = await request('POST','/api/users',{...base,...change}); check(name,400,r.status); }
    r = await request('POST','/api/users',{...base,email:`age-${crypto.randomUUID()}@example.com`,age:18}); check('12 age 18',201,r.status);
    r = await request('POST','/api/users',base); check('13 duplicate email',409,r.status);
    r = await request('GET','/api/users'); check('14 get all',200,r.status,r.data.count === r.data.data.length && r.data.count === 3);
    r = await request('GET',`/api/users/${id}`); check('15 get user',200,r.status,r.data.data?._id === id);
    const absent = new mongoose.Types.ObjectId().toString();
    r = await request('GET',`/api/users/${absent}`); check('16 nonexistent user',404,r.status);
    r = await request('GET','/api/users/123'); check('17 malformed ID',400,r.status);
    await new Promise(resolve => setTimeout(resolve, 20));
    r = await request('PATCH',`/api/users/${id}`,{age:22}); check('18 update age',200,r.status,r.data.data?.age === 22);
    saved = await User.findById(id).select('+password').lean();
    check('age persisted, password unchanged, updatedAt changed',true,saved.age === 22 && saved.password === oldHash && saved.updatedAt.getTime() > oldTime);
    r = await request('PATCH',`/api/users/${id}`,{age:15}); check('19 invalid age',400,r.status);
    r = await request('PATCH',`/api/users/${id}`,{email:adminEmail}); check('20 duplicate update email',409,r.status);
    r = await request('PATCH',`/api/users/${id}`,{password:'Changed!Pass1'}); check('21 update password',200,r.status);
    saved = await User.findById(id).select('+password').lean(); check('password changed and persisted',true,saved.password !== oldHash && await bcrypt.compare('Changed!Pass1',saved.password));
    r = await request('PATCH',`/api/users/${id}`,{password:'weak'}); check('22 weak update password',400,r.status);
    r = await request('PATCH',`/api/users/${id}`,{}); check('23 empty patch',400,r.status);
    for (const [name,method,path,body,expected,raw] of [ ['missing body','POST','/api/users',undefined,400], ['malformed JSON','POST','/api/users','{',400,true], ['bad patch ID','PATCH','/api/users/123',{age:20},400], ['bad delete ID','DELETE','/api/users/123',undefined,400], ['missing patch','PATCH',`/api/users/${absent}`,{age:20},404], ['missing delete','DELETE',`/api/users/${absent}`,undefined,404], ['unsupported field','PATCH',`/api/users/${id}`,{other:1},400], ['operator injection','PATCH',`/api/users/${id}`,{'$set':{role:'ADMIN'}},400], ['long password','PATCH',`/api/users/${id}`,{password:'A!a'+'x'.repeat(70)},400] ]) { r = await request(method,path,body,raw); check(name,expected,r.status); }
    r = await request('PATCH',`/api/users/${id}`,{email:`  ${email.toUpperCase()}  `}); check('email normalization',200,r.status,r.data.data?.email === email);
    r = await request('DELETE',`/api/users/${id}`); check('24 delete',200,r.status);
    check('deleted record absent',true,!(await User.exists({_id:id})));
    r = await request('DELETE',`/api/users/${id}`); check('25 delete again',404,r.status);
    r = await request('GET','/api/abc'); check('26 unknown route',404,r.status);
    // Exercise the real error middleware with a controlled failure in an isolated app.
    const express = require('express'); const app = express(); app.get('/', (req,res,next) => next(new Error('private diagnostic'))); app.use(require('../middleware/errorMiddleware'));
    const server = app.listen(0); await new Promise(resolve => server.once('listening', resolve));
    try { const response = await fetch(`http://127.0.0.1:${server.address().port}/`); const body = await response.json(); check('controlled unexpected error',500,response.status,body.message === 'Internal server error' && !JSON.stringify(body).includes('private diagnostic')); } finally { await new Promise(resolve => server.close(resolve)); }
    console.log('PASS | password absent from every tested response');
}
main().catch(error => { console.error('FAIL | test execution:', error.message); failures++; }).finally(async () => {
    if (mongoose.connection.readyState === 1 && created.length) await mongoose.connection.collection('users').deleteMany({ _id: { $in: created.map(id => new mongoose.Types.ObjectId(id)) } });
    await mongoose.disconnect(); child.kill(); process.exitCode = failures ? 1 : 0;
});
