$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
if (-not (Test-Path .venv)) {
  py -3.12 -m venv .venv
  if ($LASTEXITCODE -ne 0) { throw "Python 3.12 fehlt." }
}
$py = ".\.venv\Scripts\python.exe"
& $py -m pip install --upgrade pip
if ($LASTEXITCODE -ne 0) { throw "pip" }
& $py -m pip install torch==2.8.0 torchaudio==2.8.0 --index-url https://download.pytorch.org/whl/cu128
if ($LASTEXITCODE -ne 0) { throw "PyTorch" }
& $py -m pip install qwen-tts==0.1.1
if ($LASTEXITCODE -ne 0) { throw "Qwen" }
& $py -m pip check
if ($LASTEXITCODE -ne 0) { throw "Abhaengigkeiten" }
& $py -c "import torch, qwen_tts; print(torch.cuda.get_device_name(0)); print(torch.ones(1, device='cuda')+1)"
if ($LASTEXITCODE -ne 0) { throw "CUDA oder Qwen" }
& $py studio.py check
