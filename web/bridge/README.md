# ZedBoard browser demo

This bridge runs on the Windows lab laptop. The browser crops each image to a square and resizes it to 32 by 32. Python relays planar RGB through the Vitis debugger to the local board. The display pairs the returned score vector with the preceding frame in the double buffer. The large preview shows the current camera feed. The small preview shows the input that produced the scores. FPS counts results received by the browser.

1. Extract the entire kit on the lab computer. Use the existing Python installation and Vitis 2025.2 on S drive. The lab kit includes websockets 15.0.1. The public repository excludes the device binaries.
2. Power the ZedBoard in JTAG mode and connect PROG J17. Close Vivado Hardware Manager and other JTAG sessions.
3. Double-click Website.cmd. Leave the window open and copy its temporary code into https://jarvis37.github.io/zta-cnn/demo only.
4. Click Start camera in Chrome or Edge. This resets the board and replaces its volatile configuration. Allow local network access and camera access when prompted. Initialization takes about 15 seconds. Do not use a shared or untrusted computer.
5. Hold one CIFAR-10 object in good light. Predictions are raw class scores. Press Stop or switch tabs to release the camera. Wait for Disconnected before closing the console. Close the bridge when finished.

If the bridge is unavailable, check site permissions for local network access. The bridge binds only to 127.0.0.1:18737, checks the Pages origin and uses a fresh random code each launch. Five invalid attempts lock pairing for one minute. Never forward the port or share the code. No need to disable browser protections. The included board script checks the lab cable serial.

To rebuild the local kit, combine this directory with the lab pipeline files board.py, stream.tcl, firmware/stream.bin, demo.bin, model.bin, ps7_init.tcl and zed_zta.bit, then install websockets==15.0.1 into bridge_lib.
