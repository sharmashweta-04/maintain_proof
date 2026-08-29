import os
import win32com.client

workspace_dir = r"c:\Users\sharm\OneDrive\Desktop\digital twin"
pptx_path = os.path.join(workspace_dir, "MaintainProof_Pitch_Deck_v6.pptx")

print("File path:", pptx_path)
print("File exists:", os.path.exists(pptx_path))
print("File size:", os.path.getsize(pptx_path) if os.path.exists(pptx_path) else "N/A")

try:
    print("Initializing PowerPoint COM Application...")
    powerpoint = win32com.client.Dispatch("PowerPoint.Application")
    powerpoint.Visible = True
    print("PowerPoint initialized successfully.")
    
    print("Opening presentation...")
    # Using normal backslashes and converting to absolute path
    abs_pptx_path = os.path.abspath(pptx_path)
    print("Absolute path passed to PPT:", abs_pptx_path)
    
    import shutil
    import tempfile
    
    temp_dir = tempfile.gettempdir()
    temp_pptx_path = os.path.join(temp_dir, "MaintainProof_Pitch_Deck_v7.pptx")
    shutil.copy2(os.path.join(workspace_dir, "MaintainProof_Pitch_Deck_v7.pptx"), temp_pptx_path)
    print("Copied to temp:", temp_pptx_path)
    
    # Open presentation
    presentation = powerpoint.Presentations.Open(temp_pptx_path, ReadOnly=True)
    print("Presentation opened successfully!")
    print("Slide count:", len(presentation.Slides))
    
    presentation.Close()
    powerpoint.Quit()
    print("Closed PowerPoint successfully.")
except Exception as e:
    print("Failed with exception:", e)
