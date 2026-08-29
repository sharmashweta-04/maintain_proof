import os
import sys
import time
import shutil

# Text-to-speech text for each of the 6 slides
VOICEOVERS = [
    # Slide 1: Title, Team & Problem
    "Hello everyone. We are Decentered Agents, and today we're presenting MaintainProof. "
    "We solve the exact problem this hackathon series is built to fight — the ninety-eight percent hackathon abandonment rate. "
    "Currently, grant programs, DAOs, and VCs release bounty and grant funds on a promise, "
    "with no reliable way to verify a funded project is still being worked on. "
    "MaintainProof turns \"trust me\" into \"verify me.\"",
    
    # Slide 2: Solution & 4 AI Factors
    "Our solution combines an AI agent that scores real GitHub activity with a smart contract escrow that releases funds only when verified alive. "
    "We evaluate four independent factors: code quality, documentation updates, feature progress, and commit authenticity. "
    "Each factor is independently weighted and capped, then combined into a single Authenticity Score between zero and one hundred, "
    "which is submitted on-chain by our oracle.",
    
    # Slide 3: Technical Architecture
    "Here is our technical architecture. It runs in a clean flow: our GitHub scraper pulls diffs, the AI agent scores them, "
    "and the Oracle signs the payload. The escrow contract verifies the signature and checks the threshold. "
    "If the score is sixty or higher, a twenty-five percent tranche is automatically released. "
    "If not, the escrow freezes and misses accumulate. "
    "This prevents gaming because spamming commit logs alone won't move the score.",
    
    # Slide 4: Tech Stack
    "Our stack is cleanly integrated: an AI layer running a commit-diff evaluator in githubAnalyzer.js, "
    "a blockchain layer with our Solidity escrow contract, "
    "a bridge script signing clients with ethers.js, "
    "and an interactive dashboard built in React.",
    
    # Slide 5: Roadmap
    "Our roadmap outlines the progression. Stage one is our working prototype. "
    "Stages two and three introduce soulbound reputation NFTs and multi-repository tracking. "
    "Stage four opens a plug-and-play public API for any DAO or VC, "
    "and Stage five achieves fully autonomous cross-chain infrastructure.",
    
    # Slide 6: Impact
    "Beyond this hackathon, MaintainProof is general-purpose infrastructure anyone funding builders can use — "
    "including hackathons, DAOs, VCs, universities, and open source communities. "
    "MaintainProof turns \"trust me\" into \"verify me.\" Thank you."
]

def main():
    print("==================================================")
    print("STARTING BROWSER-AUTOMATED VIDEO PIPELINE")
    print("==================================================")

    # Paths
    workspace_dir = os.path.abspath(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    temp_dir = os.path.join(workspace_dir, "temp_video_build")
    output_video_path = os.path.join(workspace_dir, "MaintainProof_Pitch_Video.mp4")
    desktop_video_path = r"c:\Users\sharm\OneDrive\Desktop\MaintainProof_Pitch_Video.mp4"

    # 1. Clean and create temporary build directory
    if os.path.exists(temp_dir):
        shutil.rmtree(temp_dir)
    os.makedirs(temp_dir, exist_ok=True)
    print(f"Created temporary build directory: {temp_dir}")

    # 2. Capture React Slide Presentation Screens via Playwright
    print("Capturing React slide presentation screens from http://localhost:3000...")
    slide_files = []
    
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print("playwright is not installed. Please run: pip install playwright")
        sys.exit(1)
        
    try:
        with sync_playwright() as p:
            print("Launching headless Chromium...")
            browser = p.chromium.launch(headless=True)
            page = browser.new_page()
            
            # Set high-definition landscape resolution
            page.set_viewport_size({"width": 1280, "height": 720})
            
            print("Navigating to local React dashboard...")
            page.goto("http://localhost:3000/", timeout=15000)
            
            # Wait for slides tab to load and click it
            print("Switching to slide presenter mode...")
            page.wait_for_selector("text=Slide Pitch Deck")
            page.click("text=Slide Pitch Deck")
            time.sleep(1.5) # Wait for view-change transition
            
            # Press "f" key to toggle clean borderless presentation mode
            print("Entering fullscreen layout...")
            page.keyboard.press("f")
            time.sleep(1.5) # Let layout adapt and scrollbars hide
            
            # Slide-by-slide capturing loop
            for idx in range(6):
                slide_img = os.path.join(temp_dir, f"slide_{idx+1}.png")
                print(f"   Capturing Slide {idx+1} screen...")
                page.screenshot(path=slide_img)
                slide_files.append(slide_img)
                
                if idx < 5:
                    # Press Right Arrow to navigate to the next slide
                    page.keyboard.press("ArrowRight")
                    time.sleep(1.0) # Wait for Vite slide transitions
            
            browser.close()
            print("React slides captured successfully.")
    except Exception as e:
        print(f"Error capturing slides: {e}")
        print("Ensure 'npm run dev' is active on http://localhost:3000/")
        sys.exit(1)

    # 3. Generate Voiceover MP3s using gTTS
    print("Generating voiceover audio files using Google Text-to-Speech (gTTS)...")
    try:
        from gtts import gTTS
    except ImportError:
        print("gTTS is not installed. Please run: pip install gtts")
        sys.exit(1)

    audio_files = []
    for idx, text in enumerate(VOICEOVERS):
        audio_path = os.path.join(temp_dir, f"voiceover_slide_{idx+1}.mp3")
        print(f"   Synthesizing Slide {idx+1} voiceover...")
        tts = gTTS(text=text, lang='en', tld='com', slow=False)
        tts.save(audio_path)
        audio_files.append(audio_path)
    print("Voiceover audio generation complete.")

    # 4. Combine Slides & Audio into Video using MoviePy
    print("Combining slides and audio tracks into final video...")
    try:
        from moviepy import ImageClip, AudioFileClip, concatenate_videoclips
    except ImportError:
        print("moviepy is not installed. Please run: pip install moviepy")
        sys.exit(1)

    video_clips = []
    for idx in range(len(slide_files)):
        slide_img = slide_files[idx]
        audio_path = audio_files[idx]
        
        print(f"   Processing Slide {idx+1} clip...")
        
        # Load audio clip to measure duration
        audio_clip = AudioFileClip(audio_path)
        duration = audio_clip.duration
        
        # Create image clip for that duration
        image_clip = ImageClip(slide_img).with_duration(duration)
        
        # Combine image and audio
        video_clip = image_clip.with_audio(audio_clip)
        video_clips.append(video_clip)

    # Concatenate all slide clips
    print("Concatenating all clips...")
    final_video = concatenate_videoclips(video_clips, method="compose")
    
    # Write output video (MP4)
    print(f"Rendering video to: {output_video_path}")
    final_video.write_videofile(
        output_video_path,
        fps=12,
        codec="libx264",
        audio_codec="aac",
        temp_audiofile=os.path.join(temp_dir, "temp_combined_audio.m4a"),
        remove_temp=True
    )
    print("Video rendering complete.")

    # Clean up clips
    for clip in video_clips:
        clip.close()
    final_video.close()

    # 5. Copy final video to Desktop
    shutil.copy(output_video_path, desktop_video_path)
    print(f"Copied video file to Desktop: {desktop_video_path}")

    # Clean up temp files
    try:
        shutil.rmtree(temp_dir)
        print("Temporary files cleaned up.")
    except Exception as e:
        print(f"Non-critical cleanup error: {e}")

    print("==================================================")
    print("SUCCESS! MaintainProof Pitch Video Generated!")
    print("==================================================")

if __name__ == "__main__":
    main()
