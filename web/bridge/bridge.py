"""Local ZedBoard interface. No camera access, storage, or external listener."""
import sys, secrets, threading, time, webbrowser
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent/'bridge_lib'))
from websockets.sync.server import serve
from websockets.exceptions import ConnectionClosed
from board import Board
ORIGIN='https://jarvis37.github.io'
PORT=18737
lock=threading.Lock()
failures=[]
code=secrets.token_hex(5)
def handle(ws):
 if ws.request.path!='/zta-cnn' or ws.request.headers.get('Host')!=f'127.0.0.1:{PORT}':
  ws.close(1008)
  return
 if not lock.acquire(False):
  ws.close(1013,'Board busy')
  return
 board=None
 try:
  pin=ws.recv(timeout=6)
  now=time.monotonic()
  failures[:]=[t for t in failures if now-t<60]
  if len(failures)>=5 or not isinstance(pin,str) or not pin.isascii() or not secrets.compare_digest(pin,code):
   failures.append(now)
   ws.close(1008,'Pairing failed')
   return
  ws.send('boot')
  print('Initializing J17 and verifying a known image...',flush=True)
  board=Board()
  board.start()
  ws.send('ready')
  print('Board ready. Stop from the website or close this window.',flush=True)
  while True:
   data=ws.recv(timeout=25)
   if not isinstance(data,bytes) or len(data)!=3072:
    ws.close(1008,'Expected planar RGB')
    break
   prediction=board.push(data)
   ws.send('primed' if prediction is None else prediction)
 except (ConnectionClosed,TimeoutError):
  pass
 except Exception as e:
  print('Check board, cable and Vitis:',str(e)[:350],flush=True)
  ws.close(1011,'Board failed')
 finally:
  try:
   if board:
    board.close()
    print('Disconnected.',flush=True)
  finally:lock.release()
if __name__=='__main__':
 with serve(handle,'127.0.0.1',PORT,origins=[ORIGIN],compression=None,max_size=3072,max_queue=2,close_timeout=2) as server:
  print('ZTA-CNN  |  Local USB bridge\nPairing code:',code,flush=True)
  print('Use only on '+ORIGIN+'/zta-cnn/demo. Leave this window open. Ctrl+C exits.',flush=True)
  if '--no-browser' not in sys.argv:webbrowser.open(ORIGIN+'/zta-cnn/demo')
  try:server.serve_forever()
  except KeyboardInterrupt:pass
