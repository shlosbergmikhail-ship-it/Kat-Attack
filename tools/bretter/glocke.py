# Ringglocke der Katzenarena freistellen (Wunsch von Johannes, Scenario 28.12.2026) -> bilder/ring-glocke.webp
import sys, cv2, numpy as np
sys.path.insert(0,'tools/hof-neu'); import einbau_teile as T
K=T.frei('bretter/arena-glocke'); ys,xs=np.where(K[...,3]>.4); k=300/(ys.max()-ys.min()); b=int((xs.max()-xs.min())*k)+6
T.webp('ring-glocke',T.ebene(K,b,306,[[k,0,3-xs.min()*k],[0,k,3-ys.min()*k]]),90); print(b)
