#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
python3.12 -m venv .venv
.venv/bin/python -m pip install --upgrade pip
.venv/bin/python -m pip install torch==2.8.0 torchaudio==2.8.0 --index-url https://download.pytorch.org/whl/cu128
.venv/bin/python -m pip install qwen-tts==0.1.1
.venv/bin/python -m pip check
.venv/bin/python -c "import torch, qwen_tts; print(torch.cuda.get_device_name(0)); print(torch.ones(1, device='cuda')+1)"
.venv/bin/python studio.py check
