# 🎨 AI Art Tools Setup Guide for Wolf King

## Installation Status ✅

### ✅ Successfully Installed:
1. **ComfyUI** - Advanced node-based AI art workflows (WORKING)
2. **Stable Diffusion WebUI** - Popular web interface (NEEDS GPU SETUP)

### ❌ Not Compatible:
3. **InvokeAI** - Requires Python 3.10-3.12 (you have 3.13.7)

## 🚀 Quick Start

### ComfyUI (READY TO USE)
**Location:** `C:\Users\Wolf King\AI-Art-Tools\ComfyUI`

**To Launch:**
```bash
# Option 1: Use the launch script
C:\Users\Wolf King\AI-Art-Tools\ComfyUI\launch.bat

# Option 2: Manual launch
cd "C:\Users\Wolf King\AI-Art-Tools\ComfyUI"
venv\Scripts\activate.ps1
python main.py --auto-launch
```

**For CPU mode (current setup):**
```bash
python main.py --cpu --auto-launch
```

### Stable Diffusion WebUI (NEEDS MODELS)
**Location:** `C:\Users\Wolf King\AI-Art-Tools\stable-diffusion-webui`

**To Launch:**
```bash
# Use the fixed launch script
C:\Users\Wolf King\AI-Art-Tools\stable-diffusion-webui\launch_fixed.bat
```

## 🦊 Getting Models for Furry Art

### Recommended Models to Download:

1. **Base Models:**
   - SDXL Base 1.0 (6.9GB) - General purpose
   - SD 1.5 (4GB) - Smaller, faster

2. **Furry-Specific Models:**
   - **Fluffyrock** - Great for anthropomorphic characters
   - **Yiffy** - Popular furry art model
   - **Furry SDXL** - SDXL-based furry model

3. **LoRAs for Character Enhancement:**
   - Various artist style LoRAs
   - Species-specific LoRAs (wolf, fox, dragon, etc.)

### Download Locations:
- **Hugging Face:** https://huggingface.co/models
- **CivitAI:** https://civitai.com (best for furry models)
- **GitHub releases** for specific projects

## 🔧 Next Steps to Optimize

### For GPU Acceleration:
1. Install CUDA-enabled PyTorch:
   ```bash
   pip uninstall torch torchvision torchaudio
   pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu121
   ```

### For InvokeAI (if desired):
1. Install Python 3.11 alongside your current Python
2. Use Python 3.11 specifically for InvokeAI

## 🎯 Best Tool for Your Needs

For creating **anthropomorphic furry versions** of yourself:

1. **Start with ComfyUI** - Most flexible and powerful
2. **Download furry-specific models** from CivitAI
3. **Use img2img workflows** to transform your photo
4. **Apply furry LoRAs** for species characteristics

## 📁 Directory Structure
```
C:\Users\Wolf King\AI-Art-Tools\
├── ComfyUI\                    (✅ READY)
│   ├── models\
│   │   ├── checkpoints\       (Put .safetensors/.ckpt files here)
│   │   ├── loras\            (Put LoRA files here)
│   │   └── vae\              (Put VAE files here)
│   ├── launch.bat            (Quick launch script)
│   └── venv\                 (Python environment)
├── stable-diffusion-webui\    (⚠️ NEEDS GPU SETUP)
│   ├── models\Stable-diffusion\
│   ├── launch_fixed.bat      (Fixed launch script)
│   └── venv\
└── InvokeAI\                  (❌ INCOMPATIBLE PYTHON)
```

## 🦎 Furry Art Generation Tips

1. **Use specific prompts** like:
   - "anthropomorphic wolf, detailed fur, standing pose"
   - "furry character, {species}, digital art"
   
2. **Important settings:**
   - Use img2img with your photo as base
   - Denoising strength: 0.6-0.8 for good transformation
   - Steps: 20-50 for quality
   
3. **ComfyUI workflow tips:**
   - Use "Load Image" node for your reference photo
   - Connect to "img2img" workflow
   - Add LoRA nodes for furry characteristics

Would you like me to help you download specific models or start ComfyUI to test it out?
