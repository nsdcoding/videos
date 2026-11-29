import sys,os,json,base64,time,mimetypes
sys.path.insert(0,'/home/user/videos/skills/motion-video-style/scripts')
import vertex_assets as va
class VX(va.Vertex):
    def img(self,prompt,out,refs=(),model='gemini-2.5-flash-image',aspect='16:9',size=None):
        parts=[]
        for ref in refs:
            mime=mimetypes.guess_type(ref)[0] or 'image/png'
            parts.append({"inlineData":{"mimeType":mime,"data":base64.b64encode(open(ref,'rb').read()).decode()}})
        parts.append({"text":prompt})
        ic={"aspectRatio":aspect}
        if size: ic["imageSize"]=size
        d=self.generate(model,{"contents":[{"role":"user","parts":parts}],"generationConfig":{"responseModalities":["IMAGE"],"imageConfig":ic}})
        open(out,'wb').write(base64.b64decode(d['data']))
        return out
