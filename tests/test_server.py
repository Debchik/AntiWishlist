import base64
import io
import unittest
from unittest.mock import patch
from PIL import Image
import server

def sample():
    b=io.BytesIO()
    Image.new("RGB",(16,16),"red").save(b,format="JPEG")
    return "data:image/jpeg;base64,"+base64.b64encode(b.getvalue()).decode()

class ApiTest(unittest.TestCase):
    def setUp(self):
        self.client=server.app.test_client()

    def test_local_only(self):
        self.assertEqual(self.client.get("/api/health").status_code,200)
        self.assertEqual(self.client.get("/api/health",headers={"Host":"evil.example"}).status_code,403)
        self.assertEqual(self.client.post("/api/analyze",json={},headers={"Origin":"https://evil.example"}).status_code,403)

    def test_invalid_images(self):
        self.assertEqual(self.client.post("/api/analyze",json={"images":[]}).status_code,400)
        self.assertEqual(self.client.post("/api/analyze",json={"images":["data:image/jpeg;base64,abc"]}).status_code,400)

    def test_partial_failure(self):
        art={"shapes":[{"c":"#ff0000","p":[[0,0],[1,0],[1,1]]}]}
        with patch("server.vectorize",return_value=art),patch("server.describe",side_effect=RuntimeError("unavailable")):
            r=self.client.post("/api/analyze",json={"images":[sample()]})
        self.assertEqual(r.status_code,200)
        self.assertEqual(r.json["art"],art)
        self.assertIsNone(r.json["metadata"])
        self.assertEqual(len(r.json["warnings"]),1)

    def test_both_stages(self):
        with patch("server.vectorize",return_value={"shapes":[]}),patch("server.describe",return_value={"name":"Test","placement":"0:s1"}):
            r=self.client.post("/api/analyze",json={"images":[sample(),sample()]})
        self.assertEqual(r.status_code,200)
        self.assertEqual(r.json["metadata"]["placement"],"0:s1")
        self.assertEqual(r.json["warnings"],[])

    def test_avatar(self):
        with patch("server.describe_avatar",return_value={"hairStyle":"curly"}):
            r=self.client.post("/api/avatar",json={"images":[sample()]})
        self.assertEqual(r.status_code,200)
        self.assertEqual(r.json["avatar"]["hairStyle"],"curly")
        self.assertEqual(self.client.post("/api/avatar",json={"images":[sample(),sample()]}).status_code,400)

    def test_avatar_sanitizes_model_output(self):
        a=server.avatar_data({"skin":"url(bad)","hairStyle":"invalid","glasses":True,"beard":"true"})
        self.assertEqual(a["skin"],"#e5b58d")
        self.assertEqual(a["hairStyle"],"short")
        self.assertTrue(a["glasses"])
        self.assertFalse(a["beard"])

    def test_garment_sanitizes_style(self):
        g=server.garment_data({"type":"bottom","style":"tee","color":"invalid"})
        self.assertEqual(g["style"],"pants")
        self.assertEqual(g["color"],"#a4a882")

if __name__=="__main__":
    unittest.main()
