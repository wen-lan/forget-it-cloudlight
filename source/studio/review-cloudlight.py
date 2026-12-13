"""Assemble contact sheets of actual renders and sample the two masters at matching PTS."""
from pathlib import Path
import argparse, json, subprocess, cv2 as cv, numpy as np, imageio_ffmpeg
from concurrent.futures import ThreadPoolExecutor

root=Path(__file__).resolve().parent
proof=root/'review'
ff=imageio_ffmpeg.get_ffmpeg_exe()
def frame(src,t):
    raw=subprocess.check_output([ff,'-v','error','-ss',str(t),'-threads','3','-i',str(src),
          '-an','-frames:v','1','-vf','scale=in_color_matrix=bt709:in_range=tv:out_range=full',
          '-pix_fmt','bgr24','-f','rawvideo','-'])
    return np.frombuffer(raw,np.uint8).reshape(1080,1920,3)

def board(images,labels,path,cols,width):
    height=width*9//16
    grid=np.zeros((((len(images)+cols-1)//cols)*(height+32),cols*width,3),np.uint8)
    for i,(im,label) in enumerate(zip(images,labels)):
        x=(i%cols)*width
        y=(i//cols)*(height+32)
        grid[y:y+height,x:x+width]=cv.resize(im,(width,height),interpolation=cv.INTER_AREA)
        cv.putText(grid,label,(x+12,y+height+22),cv.FONT_HERSHEY_SIMPLEX,.48,(216,207,186),1,cv.LINE_AA)
    cv.imencode('.jpg',grid,[cv.IMWRITE_JPEG_QUALITY,95])[1].tofile(path)
    print(path)

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('tag')
    p.add_argument('--take',nargs='+',type=int,default=[])
    p.add_argument('--width',type=int,default=512)
    p.add_argument('--cols',type=int,default=3)
    p.add_argument('--compare',action='store_true')
    p.add_argument('--motion',action='store_true')
    p.add_argument('--overview',action='store_true')
    p.add_argument('--lyrics',action='store_true')
    args=p.parse_args()
    if args.overview:
        master=root.parent/'Forget It - 云灯 (1080p60 竖排双语).mp4'
        times=[5.4,35.8,47.3,59.6,85.1,109.8,120.1,146.3,191.7]
        with ThreadPoolExecutor(3) as pool:
            ims=list(pool.map(lambda t:frame(master,t),times))
        board(ims,[f'{i+1:02}    /    {int(t)//60:02}:{t%60:04.1f}' for i,t in enumerate(times)],
              proof/'cloudlight-overview.jpg',3,576)
    elif args.motion:
        master=root.parent/'Forget It - 云灯 (1080p60 无字幕).mp4'
        for tag,start,offsets in [
             ('gantry',98.80,[0,5,9,11,12,13,14,15,17,19,21,24]),
             ('shop',62.95,[17,48,72,102,140,189]),
             ('sky',108.18,[0,11,20,45,96,170]),
             ('reflection',52.7167,[0,15,50,85,160,199])]:
            raw=subprocess.check_output([ff,'-nostdin','-v','error','-ss',str(start),
               '-i',str(master),'-an','-frames:v',str(max(offsets)+1),
               '-vf','scale=640:360:in_color_matrix=bt709:in_range=tv:out_range=full',
               '-pix_fmt','bgr24','-f','rawvideo','-'])
            ims=np.frombuffer(raw,np.uint8).reshape(-1,360,640,3)
            board(ims[offsets],[f'{start+i/60:.3f} s' for i in offsets],
                  proof/f'cloudlight-{tag}.jpg',3,448)
    elif args.compare:
        samples=[6.6,34.4,45.1,59.6,105.6,109.8,120.1,146.3,191.7]
        for cut in range(3):
            times=samples[cut*3:cut*3+3]
            files=[root.parent/('Forget It - '+n+' (1080p60 竖排双语).mp4') for n in ('夜行','云灯')]
            tasks=[(f,t) for t in times for f in files]
            with ThreadPoolExecutor(3) as pool:
                images=list(pool.map(lambda x:frame(*x),tasks))
            labels=[f'{i//2+cut*3+1:02}    {t:06.2f} s     /     '+['BEFORE','CLOUDLIGHT'][i%2] for i,(_,t) in enumerate(tasks)]
            board(images,labels,proof/f'comparison-{cut+1}.jpg',2,960)
    else:
        times=json.loads((proof/(args.tag+'.json')).read_text()) if (proof/(args.tag+'.json')).exists() else []
        indices=args.take or list(range(len(times)))
        images=[];labels=[]
        if args.lyrics:
            import runpy
            overlay=runpy.run_path(str(root/'lyric-print.py'))['render']
        for i in indices:
            im=cv.imdecode(np.fromfile(proof/f'{args.tag}-{i:02}.png',np.uint8),cv.IMREAD_COLOR)
            if args.lyrics:
                buf=cv.cvtColor(im,cv.COLOR_BGR2YUV_I420)
                overlay(buf,round(times[i]*60))
                im=cv.cvtColor(buf,cv.COLOR_YUV2BGR_I420)
            images.append(im)
            labels.append(f'{i:02}    /    {times[i]:06.2f} s' if times else str(i))
        board(images,labels,proof/(args.tag+'-proof.jpg'),args.cols,args.width)
