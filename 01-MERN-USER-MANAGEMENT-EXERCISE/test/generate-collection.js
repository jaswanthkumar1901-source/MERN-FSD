const fs = require('fs');
const user = {name:'Postman Test',email:'{{testEmail}}',password:'Strong!Pass1',age:20};
const cases = [
 ['1 Health','GET','/health',200],
 ['2 Create default user','POST','/api/users',201,user,'userId'],
 ['3 Create admin','POST','/api/users',201,{...user,email:'{{adminEmail}}',role:'ADMIN'},'adminId'],
 ['4 Invalid role','POST','/api/users',400,{...user,role:'MANAGER'}],
 ['5 Missing name','POST','/api/users',400,{email:'{{testEmail}}',password:'Strong!Pass1',age:20}],
 ['6 Invalid email','POST','/api/users',400,{...user,email:'invalid'}],
 ['7 Short password','POST','/api/users',400,{...user,password:'Ab!1'}],
 ['8 No uppercase','POST','/api/users',400,{...user,password:'lowercase!1'}],
 ['9 No lowercase','POST','/api/users',400,{...user,password:'UPPERCASE!1'}],
 ['10 No special character','POST','/api/users',400,{...user,password:'Password123'}],
 ['11 Age 17','POST','/api/users',400,{...user,age:17}],
 ['12 Age 18','POST','/api/users',201,{...user,email:'{{ageEmail}}',age:18},'ageId'],
 ['13 Duplicate email','POST','/api/users',409,user],
 ['14 Get all','GET','/api/users',200],
 ['15 Get user','GET','/api/users/{{userId}}',200],
 ['16 Missing user','GET','/api/users/{{missingId}}',404],
 ['17 Malformed ID','GET','/api/users/123',400],
 ['18 Update age','PATCH','/api/users/{{userId}}',200,{age:22}],
 ['19 Invalid age','PATCH','/api/users/{{userId}}',400,{age:15}],
 ['20 Duplicate email update','PATCH','/api/users/{{userId}}',409,{email:'{{adminEmail}}'}],
 ['21 Update password','PATCH','/api/users/{{userId}}',200,{password:'Changed!Pass1'}],
 ['22 Weak password update','PATCH','/api/users/{{userId}}',400,{password:'weak'}],
 ['23 Empty update','PATCH','/api/users/{{userId}}',400,{}],
 ['24 Delete user','DELETE','/api/users/{{userId}}',200],
 ['25 Delete again','DELETE','/api/users/{{userId}}',404],
 ['26 Unknown route','GET','/api/abc',404],
 ['Cleanup admin','DELETE','/api/users/{{adminId}}',200],
 ['Cleanup age user','DELETE','/api/users/{{ageId}}',200]
];
const item = cases.map(([name,method,path,status,body,capture]) => {
 const assertions = [
  `pm.test('Status is ${status}', () => pm.response.to.have.status(${status}));`,
  "const result = pm.response.json();",
  "pm.test('Response is an object', () => pm.expect(result).to.be.an('object'));",
  "pm.test('No password fields in response', () => pm.expect(JSON.stringify(result)).not.to.match(/\"password(?:Hash)?\"\\s*:/i));",
  "pm.test('No test password in response', () => { pm.expect(pm.response.text()).not.to.include('Strong!Pass1'); pm.expect(pm.response.text()).not.to.include('Changed!Pass1'); });"
 ];
 if (name.startsWith('1 ')) assertions.push("pm.test('Health structure', () => { pm.expect(result.status).to.eql('OK'); pm.expect(result.message).to.eql('Server is running'); });");
 else assertions.push(`pm.test('Success flag', () => pm.expect(result.success).to.eql(${status < 400}));`);
 if (status >= 400) assertions.push("pm.test('Error message', () => pm.expect(result.message).to.be.a('string'));");
 if (capture) assertions.push(`pm.test('Created user structure', () => { pm.expect(result.data).to.be.an('object'); pm.expect(result.data._id).to.be.a('string'); }); if (result.data && result.data._id) pm.collectionVariables.set('${capture}', result.data._id);`);
 if (name.startsWith('14 ')) assertions.push("pm.test('List structure', () => { pm.expect(result.data).to.be.an('array'); pm.expect(result.count).to.eql(result.data.length); });");
 if (name.startsWith('15 ') || name.startsWith('18 ') || name.startsWith('21 ')) assertions.push("pm.test('User structure', () => pm.expect(result.data._id).to.be.a('string'));");
 const request = {method,header:body === undefined ? [] : [{key:'Content-Type',value:'application/json'}],url:{raw:'{{baseUrl}}'+path,host:['{{baseUrl}}'],path:path.slice(1).split('/')}};
 if (body !== undefined) request.body = {mode:'raw',raw:JSON.stringify(body,null,2),options:{raw:{language:'json'}}};
 return {name,request,event:[{listen:'test',script:{type:'text/javascript',exec:assertions}}]};
});
const collection = {info:{name:'MERN-FSD User Management',schema:'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',description:'Run in order. Cleanup requests delete only the IDs created by this run. If interrupted, use the captured IDs to clean up manually.'},variable:[{key:'baseUrl',value:'http://localhost:5000'},{key:'userId',value:''},{key:'adminId',value:''},{key:'ageId',value:''}],event:[{listen:'prerequest',script:{type:'text/javascript',exec:["if (pm.info.requestName === '1 Health') {", "  const token = Date.now().toString(36) + Math.random().toString(36).slice(2);", "  pm.collectionVariables.set('testEmail', `test-${token}@example.com`);", "  pm.collectionVariables.set('adminEmail', `admin-${token}@example.com`);", "  pm.collectionVariables.set('ageEmail', `age-${token}@example.com`);", "  pm.collectionVariables.set('missingId', '000000000000000000000000');", "  ['userId','adminId','ageId'].forEach(key => pm.collectionVariables.unset(key));", "}"]}}],item};
fs.writeFileSync('MERN-FSD-User-Management.postman_collection.json',JSON.stringify(collection,null,2)+'\n');
