#!/bin/bash
# Final assembly: intro + narration part A + promo + narration part B + promo (outro)
set -e
cd /home/user/videos/work
T=549.77   # chapter 11 title starts here (a pause) -> mid-roll promo
ls seg/ | grep -E '^s[0-9]+\.mp4$' | sort | sed "s/^/file '/; s/$/'/" > seg/list.txt
ffmpeg -v error -y -f concat -safe 0 -i seg/list.txt -c copy narr_video.mp4
ffmpeg -v error -stats -y -i intro.mp4 -i narr_video.mp4 -i narr.mp3 -i promo.mp4 -filter_complex "
[0:v]fps=30,format=yuv420p,setsar=1[v0];[0:a]aresample=48000,aformat=channel_layouts=stereo[a0];
[1:v]split=2[n1][n2];
[n1]trim=0:$T,setpts=PTS-STARTPTS,fade=t=out:st=$(echo "$T-0.35"|bc):d=0.35[vA];
[n2]trim=start=$T,setpts=PTS-STARTPTS,fade=t=in:st=0:d=0.35[vB];
[2:a]aresample=48000,aformat=channel_layouts=stereo,asplit=2[m1][m2];
[m1]atrim=0:$T,asetpts=PTS-STARTPTS,afade=t=out:st=$(echo "$T-0.25"|bc):d=0.25[aA];
[m2]atrim=start=$T,asetpts=PTS-STARTPTS,afade=t=in:d=0.15[aB];
[3:v]fps=30,scale=1920:1080,setsar=1,format=yuv420p,fade=t=in:d=0.3,fade=t=out:st=6.7:d=0.3,split=2[p1][p2];
[3:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.8,asplit=2[q1][q2];
[v0][a0][vA][aA][p1][q1][vB][aB][p2][q2]concat=n=5:v=1:a=1[vc][a0x];[vc]hqdn3d=1.5:1.5:4:4[v];
[a0x]loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000[a]" \
 -map "[v]" -map "[a]" -c:v libx264 -preset slow -b:v 2750k -maxrate 3800k -bufsize 7600k -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart Chanakya_Neeti_Hindi_Summary_v2.mp4
ffprobe -v error -show_entries format=duration,size -of default=nw=1 Chanakya_Neeti_Hindi_Summary_v2.mp4
