"""Generate the stereo rain and rail ambience used by the gallery. No samples."""
from pathlib import Path
import subprocess
import imageio_ffmpeg
import numpy as np
from scipy.signal import butter, sosfilt

rate = 32000
frames = 11969
length = round(frames / 60 * rate)
clock = np.arange(length, dtype=np.float32) / rate
rng = np.random.default_rng(44903)
out = np.zeros((length, 2), np.float32)


def band(low, high):
    white = rng.standard_normal(length, dtype=np.float32)
    audio = sosfilt(butter(2, (low, high), fs=rate, btype='band', output='sos'), white)
    return (audio / audio.std()).astype(np.float32)


def ease(start, end):
    u = np.clip((clock-start)/(end-start), 0, 1)
    return u*u*(3-2*u)


def window(start, end, fade=3):
    return ease(start-fade, start+fade) - ease(end-fade, end+fade)


def event(at, samples, pan):
    i = round(at * rate)
    if i < 0 or i >= length:
        return
    n = min(len(samples), length-i)
    out[i:i+n] += samples[:n, None] * np.sqrt([1-pan, pan])


# Three depths of rain, sheltered carriage sections, low distant rail noise.
train = window(11,41)+window(69,74,1.5)+window(97,125)+window(157,193)
shelter = window(16,30)+window(108,112,1)+window(125,144)+window(162,177)
spray = 1 - .72*window(96,157,4) - .48*shelter
spray = np.maximum(.14,spray) * (.85 + .1*np.sin(clock*.45) + .05*np.sin(clock*.83))
shared = band(210,1950)
for channel in range(2):
    out[:,channel] += (.015 * shared + .018*band(310,4300) + .008*band(2700,8900))*spray
    out[:,channel] += band(90,420) * (.009+.005*np.sin(clock*.63+channel))
out += ((.008+.023*train)*band(43,119))[:,None]

# Tiny drops on glass. Each has distinct pitch, decay, level and stereo position.
dt = np.arange(int(rate*.074)) / rate
for at in rng.uniform(0,199,5800):
    f = rng.uniform(560,3600)
    env = np.exp(-rng.uniform(65,185)*dt) * (1-np.exp(-3700*dt))
    drop = np.sin(2*np.pi*f*dt*(1+dt*1.7)) + .75*rng.standard_normal(len(dt))
    gain = rng.uniform(.013,.085)*spray[round(at*rate)]
    event(at, gain*env*drop, rng.uniform(.06,.94))

# Paired, slightly offset wheel joints and a long, soft electric tone.
dt = np.arange(int(rate*.23)) / rate
for at in np.arange(0,199,.926):
    weight = train[round(at*rate)]
    if weight < .01:
        continue
    for delay,level in [(0,.092),(.129,.064)]:
        tone = np.sin(2*np.pi*rng.uniform(85,103)*dt) + .36*np.sin(2*np.pi*251*dt)
        clack = tone*np.exp(-25*dt) + .35*rng.standard_normal(len(dt))*np.exp(-78*dt)
        event(at+delay, clack*(1-np.exp(-640*dt))*weight*level, rng.uniform(.3,.7))
phase = np.cumsum((125+7*np.sin(.21*clock)+19*train)*(2*np.pi/rate), dtype=np.float64)
out += (train*(.009*np.sin(phase)+.005*np.sin(phase*2)))[:,None]
out *= (ease(0,1.5)*(1-ease(195,frames/60)))[:,None]
out *= .75/np.max(np.abs(out))
target = Path(__file__).resolve().parents[1]/'source'/'rain.mp3'
target.parent.mkdir(exist_ok=True)
subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-loglevel','error','-f','f32le',
                '-ar',str(rate),'-ac','2','-i','pipe:0','-codec:a','libmp3lame',
                '-b:a','160k','-y',str(target)],input=out.astype('<f4').tobytes(),check=True)
print(target)
