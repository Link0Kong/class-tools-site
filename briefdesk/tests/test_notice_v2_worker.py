import sys
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import notice_v2_worker as worker


class TestNoticeV2(unittest.TestCase):
    def test_ai_fails_closed(self):
        job = dict(id='fake', rev=1, kind='receipt')
        for raw in ['?', '{}', '{"mode":"targeted","target":"all","reason":"?"}', '{"mode":"required"}']:
            self.assertEqual(worker.classify(job, lambda *a, **kw: raw)['mode'], 'unknown')
        out = worker.classify(job, lambda *a, **kw: '{"mode":"targeted","target":"league","reason":"团员必须回应"}')
        self.assertEqual((out['mode'], out['target']), ('targeted', 'league'))

    def test_merge_evidence(self):
        values = [dict(base='new', other='mid', reason='same-item-text'),
                  dict(base='mid', other='old', reason='same-url'),
                  dict(base='new', other='unclear', reason='title-similar')]
        self.assertEqual(worker.links(values, {'auto_new'}), {'auto_mid':'auto_new','auto_old':'auto_new'})
        values.append(dict(base='old', other='new', reason='same-url'))
        self.assertEqual(worker.links(values, {}), {})

    def test_sync_preserves_compare_and_set(self):
        def rpc(path, data, method):
            self.assertEqual((path, method), ('rpc/notice_v2_sync','POST'))
            return (200, {'ready': True}) if data['p']['op']=='probe' else (200, data['p'])
        invoke = worker.sync_adapter(rpc, [dict(base='new', other='old', reason='same-item-text')], {'auto_new'})
        p = invoke("notices?id=eq.auto_old&ts=eq.10&archived=eq.false", {"archived": True}, "PATCH")[1]
        self.assertEqual((p['ts'], p['archived'], p['target']), ('10','false','auto_new'))

    def test_vendor_payloads_and_retry_identity(self):
        sent = []
        oppo = SimpleNamespace(load_secret=lambda:{},build_notification=lambda *args:{'action_parameters':'{}'},
                               send_unicast=lambda s,t,n,a:(sent.append(n) is None, 'ok'))
        vivo = SimpleNamespace(load_secret=lambda:{},vivo_auth=lambda *args:None,
                               build_notification=lambda *args:{'skipContent':'intent;end'},
                               send_one=lambda s,a,t,n:(sent.append(n) is None, 'ok'))
        harmony = SimpleNamespace(load_service_account=lambda:{},create_jwt=lambda a:None,CODE_OK='ok',
                                  build_message=lambda *args:{'payload':{'notification':{'clickAction':{'data':{}}}}},
                                  send=lambda a,j,n:sent.append(n) or 'ok')
        with patch.dict(sys.modules, oppo_push=oppo,vivo_push=vivo,harmony_push=harmony):
            for provider in ('oppo','vivo','harmony'):
                job = dict(version=2,urgent=True,provider=provider,modern=True,noticeId='auto_group',title='班级通知',
                           eventId='event-1',eventType='due',token='synthetic-only',interactionId='action-1')
                for _ in range(2):
                    self.assertTrue(worker.deliver(job,{}))
                self.assertEqual(sent[-1],sent[-2])
                self.assertNotIn('synthetic-only',str(sent[-1]))
                self.assertIn('event-1',str(sent[-1]))

    def test_one_owner_and_ack(self):
        calls = []
        jobs = iter([{'lease':'fake'},None])
        def rpc(p):
            calls.append(p)
            if p['op']=='probe':
                return dict(enabled=True, ready=True)
            if p['op']=='next':
                return next(jobs)
            return []
        self.assertIsNone(worker.tick(lambda p: None, None))
        self.assertEqual(worker.tick(rpc,None,lambda j,s: True),0)
        self.assertIn({'op':'ack','ok':True,'lease':'fake'},calls)


if __name__ == '__main__':
    unittest.main()
