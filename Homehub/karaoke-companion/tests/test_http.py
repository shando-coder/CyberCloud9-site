import unittest,tempfile,sys,threading,json,urllib.request,urllib.error
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from companion import Party,Server,Handler,scan
class HTTPTests(unittest.TestCase):
 def setUp(self):
  self.temp=tempfile.TemporaryDirectory();root=Path(self.temp.name);(root/'SF001-01 - A - Song.mp3').write_bytes(b'abcdefghij');(root/'SF001-01 - A - Song.cdg').write_bytes(bytes(24));self.cat=scan(root);self.track=next(iter(self.cat));self.server=Server(('127.0.0.1',0),Handler);self.server.party=Party(self.cat,{},root/'party.json','12345678','123456');self.server.allowed_hosts={'127.0.0.1'};self.url='http://127.0.0.1:'+str(self.server.server_port);self.server.lan_url=self.url;threading.Thread(target=self.server.serve_forever,daemon=True).start()
 def tearDown(self):self.server.shutdown();self.server.server_close();self.temp.cleanup()
 def call(self,path,data=None,token='',headers=None):
  h={'X-Party-Token':token,**(headers or {})};body=None
  if data is not None:body=json.dumps(data).encode();h['Content-Type']='application/json'
  try:
   with urllib.request.urlopen(urllib.request.Request(self.url+path,data=body,headers=h)) as r:return r.status,r.read()
  except urllib.error.HTTPError as e:return e.code,e.read()
 def test_full_flow(self):
  _,data=self.call('/api/login',{'role':'host','code':'12345678'});host=json.loads(data)['token']
  _,data=self.call('/api/login',{'role':'guest','code':'123456'});guest=json.loads(data)['token']
  self.assertEqual(self.call('/api/state')[0],401)
  self.assertEqual(self.call('/api/action',{'action':'clear'},guest)[0],403)
  self.assertEqual(self.call('/api/request',{'source':'local','singer':'Singer','track':self.track},guest)[0],200)
  self.assertEqual(self.call('/api/tv',{'status':'Ready'})[0],200)
  self.assertEqual(self.call('/api/action',{'action':'start'},host)[0],200)
  _,data=self.call('/api/state',token=host);s=json.loads(data);self.assertEqual(s['mode'],'playing')
  self.assertEqual(self.call('/media/audio/'+self.track,headers={'Range':'bytes=2-5'}),(206,b'cdef'))
  self.assertEqual(self.call('/api/tv',{'status':'Ready','ended':s['current']['id'],'revision':s['revision']})[0],200)
  self.assertEqual(json.loads(self.call('/api/state',token=host)[1])['history'][0]['outcome'],'completed')
  self.assertEqual(self.call('/api/action',{'action':'clear'},host,{'Origin':'http://evil.invalid'})[0],403)
if __name__=='__main__':unittest.main()
