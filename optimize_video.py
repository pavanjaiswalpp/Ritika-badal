"""
Optional helper script to resize, trim, speed up, or further compress
your loading screen video using the local FFmpeg binary.

Usage examples (run inside this project folder):
  python optimize_video.py input.mp4
  python optimize_video.py input.mp4 --width 360 --crf 29 --start 1.5 --end 8.0 --speed 1.25 --no-audio
"""
import argparse
import os
import subprocess
import imageio_ffmpeg


def main():
    parser = argparse.ArgumentParser(description="Optimize loading screen MP4 for web.")
    parser.add_argument("input", help="Source video path (.mp4, .mov, etc.)")
    parser.add_argument("--output", default="assets/loading-intro.mp4", help="Output MP4 path")
    parser.add_argument("--poster", default="assets/loading-poster.jpg", help="Output poster JPEG path")
    parser.add_argument("--width", type=int, default=480, help="Target width in px (keeps 9:16 aspect)")
    parser.add_argument("--crf", type=int, default=27, help="Quality 18-32 (higher = smaller file)")
    parser.add_argument("--start", type=float, default=0.0, help="Trim start time in seconds")
    parser.add_argument("--end", type=float, default=0.0, help="Trim end time in seconds (0 = full length)")
    parser.add_argument("--speed", type=float, default=1.0, help="Speed multiplier (e.g. 1.25 = 25%% faster)")
    parser.add_argument("--no-audio", action="store_true", help="Strip audio track for smallest size")
    args = parser.parse_args()

    exe = imageio_ffmpeg.get_ffmpeg_exe()
    cmd = [exe, "-y"]
    if args.start > 0:
        cmd += ["-ss", str(args.start)]
    if args.end > args.start:
        cmd += ["-to", str(args.end)]
    cmd += ["-i", args.input]

    vf_parts = [f"scale={args.width}:-2:flags=lanczos"]
    if args.speed != 1.0 and args.speed > 0:
        vf_parts.append(f"setpts=PTS/{args.speed}")
    cmd += ["-vf", ",".join(vf_parts)]

    cmd += ["-c:v", "libx264", "-preset", "slow", "-crf", str(args.crf), "-pix_fmt", "yuv420p"]
    if args.no_audio:
        cmd += ["-an"]
    else:
        if args.speed != 1.0 and 0.5 <= args.speed <= 2.0:
            cmd += ["-af", f"atempo={args.speed}"]
        cmd += ["-c:a", "aac", "-b:a", "64k", "-ac", "1"]

    cmd += ["-movflags", "+faststart", args.output]
    subprocess.run(cmd, check=True)

    subprocess.run(
        [exe, "-y", "-ss", "0.05", "-i", args.output, "-vframes", "1", "-q:v", "6", args.poster],
        check=True,
    )

    size_kb = os.path.getsize(args.output) / 1024
    print(f"Saved {args.output} ({size_kb:.1f} KB) and {args.poster}")


if __name__ == "__main__":
    main()
