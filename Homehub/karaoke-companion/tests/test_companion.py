import sys,tempfile,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from companion import Party,scan,video_id,song_names
class Tests(unittest.TestCase):
 def test_catalog(self):
  with tempfile.TemporaryDirectory() as tmp:
   root=Path(tmp); (root/'SF001-01 - Paula Abdul - Straight Up.MP3').touch();(root/'SF001-01 - Paula Abdul - Straight Up.CDG').touch();(root/'No lyrics.mp3').touch()
   c=scan(root);self.assertEqual(len(c),1);s=next(iter(c.values()));self.assertEqual(s['artist'],'Paula Abdul');self.assertEqual(s['title'],'Straight Up')
 def test_video(self):
  self.assertEqual(video_id('https://youtu.be/abcdefghijk?t=2'),'abcdefghijk');self.assertEqual(video_id('https://www.youtube.com/watch?v=abcdefghijk'),'abcdefghijk');self.assertIsNone(video_id('https://youtube.com.evil.test/watch?v=abcdefghijk'));self.assertIsNone(video_id('file:///tmp/abc'))
 def test_queue(self):
  import time
  with tempfile.TemporaryDirectory() as tmp:
   p=Party({'a':{'id':'a','artist':'A','title':'T'}},{},Path(tmp)/'party.json','123','456')
   self.assertRaises(PermissionError,p.login,'guest','123','127.0.0.1')
   self.assertEqual(p.role(p.login('guest','456','127.0.0.1')),'guest')
   p.add({'singer':'Test','track':'a'})
   self.assertRaises(ValueError,p.add,{'singer':'Test','track':'a'})
   p.add({'singer':'Second','source':'youtube','track':'abcdefghijk','title':'Song'})
   self.assertRaises(ValueError,p.action,{'action':'start'})
   p.tv_at=time.monotonic();p.tv_status='Ready';p.action({'action':'start'})
   self.assertEqual(p.mode,'playing');p.action({'action':'pause'});self.assertEqual(p.mode,'paused');p.action({'action':'resume'});p.action({'action':'finish'});self.assertEqual(p.history[-1]['outcome'],'completed');self.assertEqual(p.queue[0]['singer'],'Second')
   q=Party(p.catalog,{},p.save,'1','2');self.assertEqual(q.queue,p.queue)
if __name__=='__main__':unittest.main()
