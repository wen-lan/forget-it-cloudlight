"""Drive the film with the same FFT bins, window and release curves as player.js."""
import json, math, pathlib, subprocess, numpy as np, imageio_ffmpeg
base=pathlib.Path(__file__).resolve().parent
ffmpeg=imageio_ffmpeg.get_ffmpeg_exe()
sr=48000
fps=60
pcm=subprocess.check_output([ffmpeg,'-v','error','-i',str(base.parent/'rain.mp3'),'-vn','-ac','1','-ar',str(sr),'-f','f32le','pipe:1'])
data=np.frombuffer(pcm,dtype='<f4')
frames=round(len(data)*fps/sr)
out=[]
window=np.blackman(2049)[:-1]*.85/2048
buf=np.pad(data,(2048,0))
power=np.zeros(1025)
bass=high=0
for i in range(frames):
    end=i*sr//fps
    magnitude=abs(np.fft.rfft(buf[end:end+2048]*window))
    power=power*.74+magnitude*.26
    spectrum=np.clip(np.floor((20*np.log10(np.maximum(power,1.e-10))+100)*255/70),0,255)
    low=min(1,max(0,(np.mean(spectrum[1:1+round(130*2048/sr)])-110)/124))
    hi=min(1,np.mean(spectrum[92:246])/140)
    bass+=(low-bass)*(1-math.exp(-(18 if low>bass else 6)/fps))
    high+=(hi-high)*(1-math.exp(-10/fps))
    out.append([round(bass,6),round(high,6)])
print(json.dumps(dict(ffmpeg=ffmpeg,fps=fps,duration=len(data)/sr,track=out),ensure_ascii=True))
