"""Build GitHub Pages media from the clean Cloudlight master and original rain soundscape, at 60 Hz."""
from pathlib import Path
import argparse
import subprocess
import tempfile

import imageio_ffmpeg

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("masters", nargs="?", type=Path, default=root / "source")
args = parser.parse_args()
clean = args.masters / "Forget It - 云灯 (1080p60 无字幕).mp4"
rain = root / "source" / "rain.mp3"
dest = root / "docs" / "assets"
shots = {"night": 35.8, "crossing": 52.6, "bridge": 85.1, "cloud": 113.7,
         "moon": 146.3, "window": 109.8, "poster": 99.7}


def convert(source, second, *flags):
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), "-v", "error", "-nostdin",
                    "-ss", str(second), "-i", str(source), *flags], check=True)


for movie in (clean, rain):
    if not movie.is_file():
        parser.error(f"Missing master: {movie}")

dest.mkdir(parents=True, exist_ok=True)
with tempfile.TemporaryDirectory(dir=dest) as temp:
    folder = Path(temp)
    for key, t in shots.items():
        convert(clean, t, "-frames:v", "1", "-q:v", "2", str(folder / (key + ".jpg")))
    clip = folder / "cloudlight.mp4"
    # Whole cloud sequence. Keep both streams on the original frame grid.
    length = (7535 - 5863) / 60
    convert(clean, 5863 / 60, "-ss", str(5863 / 60), "-i", str(rain), "-t", str(length), "-map", "0:v:0", "-map", "1:a:0",
            "-c:v", "libx264", "-preset", "slow", "-pix_fmt", "yuv420p", "-threads", "8",
            "-b:v", "6200k", "-maxrate", "6600k", "-bufsize", "8500k", "-g", "120",
            "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
            "-c:a", "aac", "-b:a", "192k",
            "-af", f"afade=in:d=0.32,afade=out:st={length - .9}:d=0.9",
            "-map_metadata", "-1", "-movflags", "+faststart", str(clip))
    if clip.stat().st_size >= 25 * 1024 * 1024:
        raise ValueError("Preview is larger than the GitHub browser upload limit")
    # GitHub renders the short loop directly in the repository README.
    gif = folder / "train.gif"
    convert(clean, 99.55, "-filter_complex",
            "[0:v]trim=duration=3.2,fps=12,scale=704:396:flags=lanczos,split[x][y];"
            "[x]palettegen=stats_mode=full:reserve_transparent=0[p];"
            "[y][p]paletteuse=dither=bayer:bayer_scale=3",
            "-loop", "0", str(gif))
    gif.replace(root / "train.gif")
    for path in folder.iterdir():
        print(path.name, path.stat().st_size)
        path.replace(dest / path.name)
