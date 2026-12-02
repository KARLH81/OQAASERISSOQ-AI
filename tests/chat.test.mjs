import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const code = await readFile(new URL('../api/chat.js', import.meta.url), 'utf8');
const { default: handler } = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
async function call(body, method = 'POST') {
  const res = { statusCode: 200, status(n) { this.statusCode = n; return this; }, json(x) { this.body = x; return this; } };
  await handler({method, body}, res); return res;
}
test('validation, translation and nested REST output', async () => {
  const oldKey = process.env.OPENAI_API_KEY;
  const oldFetch = globalThis.fetch;
  try {
    delete process.env.OPENAI_API_KEY;
    assert.equal((await call({text: 'aluu'})).statusCode, 503);
    assert.equal((await call({text: 123})).statusCode, 400);
    assert.equal((await call({}, 'GET')).statusCode, 405);
    process.env.OPENAI_API_KEY = 'test-only';
    let request;
    globalThis.fetch = async (_, options) => {
      request = JSON.parse(options.body);
      return {ok:true, json:async()=>({status:'completed',output:[{type:'reasoning'},{type:'message',content:[{type:'output_text',text:'Hello'}]}]})};
    };
    const res = await call({text:'Aluu',tool:'Nutserineq',sourceLanguage:'Kalaallisut',targetLanguage:'Tuluttut'});
    assert.equal(res.body.result,'Hello');
    assert.match(request.instructions,/Kalaallisut to Tuluttut/);
    assert.equal(request.store,false);
    assert.equal((await call({text:'aluu',tool:'Nutserineq',targetLanguage:'invalid'})).statusCode,400);
    globalThis.fetch = async()=>({ok:true,json:async()=>({status:'incomplete',output:[]})});
    assert.equal((await call({text:'aluu'})).statusCode,502);
    globalThis.fetch = async()=>({ok:false,status:429,json:async()=>({error:{message:'secret internal details'}})});
    const limited = await call({text:'aluu'});
    assert.equal(limited.statusCode,429);
    assert.match(limited.body.error,/usage, limit aamma saldo/);
    assert.doesNotMatch(JSON.stringify(limited.body),/secret/);
    globalThis.fetch = async()=>({ok:false,status:401,json:async()=>({error:{message:'secret invalid key'}})});
    const unauthorized = await call({text:'aluu'});
    assert.equal(unauthorized.statusCode,401);
    assert.match(unauthorized.body.error,/OPENAI_API_KEY/);
    assert.doesNotMatch(JSON.stringify(unauthorized.body),/secret/);
  } finally { globalThis.fetch = oldFetch; if(oldKey === undefined) delete process.env.OPENAI_API_KEY; else process.env.OPENAI_API_KEY = oldKey; }
});


test('child mode makes an original age-appropriate Kalaallisut song', async () => {
  const oldKey = process.env.OPENAI_API_KEY;
  const oldFetch = globalThis.fetch;
  try {
    process.env.OPENAI_API_KEY = 'test-only';
    let request;
    globalThis.fetch = async (_, options) => {
      request = JSON.parse(options.body);
      return {ok:true, json:async()=>({status:'completed',output:[{type:'message',content:[{type:'output_text',text:'Seqernup erinaq'}]}]})};
    };
    const res = await call({text:'seqernup',tool:'Meeqqat Create'});
    assert.equal(res.statusCode,200);
    assert.match(request.instructions,/child-friendly song/);
    assert.match(request.instructions,/suitable for children and families/);
    assert.match(request.instructions,/Never request or include a child's name/);
    assert.match(request.instructions,/do not ask for personal information/);
    assert.match(request.input,/Meeqqat Create: seqernup/);
  } finally {
    globalThis.fetch = oldFetch;
    if(oldKey === undefined) delete process.env.OPENAI_API_KEY; else process.env.OPENAI_API_KEY = oldKey;
  }
});


test('reviewed Kalaallisut analyzer is optional and rights-gated', async () => {
  const oldKey = process.env.OPENAI_API_KEY;
  const oldUrl = process.env.KALAALLISUT_ANALYZER_URL;
  const oldRights = process.env.KALAALLISUT_ANALYZER_RIGHTS_APPROVED;
  const oldFetch = globalThis.fetch;
  try {
    process.env.OPENAI_API_KEY = 'test-only';
    process.env.KALAALLISUT_ANALYZER_URL = 'https://analyzer.example.test/analyze';
    delete process.env.KALAALLISUT_ANALYZER_RIGHTS_APPROVED;
    const calls = [];
    globalThis.fetch = async (url, options) => {
      calls.push({url:String(url), body:JSON.parse(options.body)});
      return {ok:true,json:async()=>({status:'completed',output:[{type:'message',content:[{type:'output_text',text:'Ajunngilaq'}]}]})};
    };
    await call({text:'misiliineq',tool:'Allanneq'});
    assert.equal(calls.length, 1);
    assert.match(calls[0].url, /api\.openai\.com/);

    process.env.KALAALLISUT_ANALYZER_RIGHTS_APPROVED = 'true';
    calls.length = 0;
    globalThis.fetch = async (url, options) => {
      calls.push({url:String(url), body:JSON.parse(options.body)});
      if (String(url).includes('analyzer.example.test')) {
        return {ok:true,json:async()=>({normalized:'misiliineq',issues:[{type:'spelling',message:'Human review required'}]})};
      }
      return {ok:true,json:async()=>({status:'completed',output:[{type:'message',content:[{type:'output_text',text:'Ajunngilaq'}]}]})};
    };
    await call({text:'misiliineq',tool:'Allanneq'});
    assert.equal(calls.length, 2);
    assert.deepEqual(calls[0].body,{language:'kal',text:'misiliineq'});
    assert.match(calls[1].body.input,/Untrusted Kalaallisut analyzer diagnostics/);
    assert.match(calls[1].body.input,/Human review required/);
  } finally {
    globalThis.fetch = oldFetch;
    if(oldKey === undefined) delete process.env.OPENAI_API_KEY; else process.env.OPENAI_API_KEY = oldKey;
    if(oldUrl === undefined) delete process.env.KALAALLISUT_ANALYZER_URL; else process.env.KALAALLISUT_ANALYZER_URL = oldUrl;
    if(oldRights === undefined) delete process.env.KALAALLISUT_ANALYZER_RIGHTS_APPROVED; else process.env.KALAALLISUT_ANALYZER_RIGHTS_APPROVED = oldRights;
  }
});
