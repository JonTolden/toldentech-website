# STM32WLE LoRa visualization assets

The geometry is derived from Jon Tolden's supplied `STM32WLE LoRa (1).zip`, specifically `STM32WLE LoRa/STM32WLE LoRa.kicad_pcb`. The original design was not changed. KiCad 10 exported the real board outline, copper routing, pads, vias, silkscreen, and available component models.

The board is 36 x 19 mm with four copper layers and 1.6 mm nominal thickness. The GLB uses metres, +Y up, and the board in the XZ plane centered around the XZ origin. There are 53 source footprints.

Six missing custom component models use package envelopes. The STM32WLE5CCU6 envelope follows ST's 7 x 7 x 0.55 mm UFQFPN package, and the ADM7170 follows Analog Devices' 3 x 3 x 0.75 mm package. Other envelopes follow the source fabrication outlines; heights are illustrative where vendor models were unavailable. These are portfolio visuals, not manufacturing models.

The CAD faces were merged by material, positions quantized to 1 micrometre, and normals quantized to signed bytes. The GLB uses `KHR_mesh_quantization`, supported directly by Three.js GLTFLoader. Validation found zero errors and zero warnings. `board-poster.webp` is a software render of this same geometry; `board-layout.svg` is a native KiCad layer export.

Electronic design: Jon Tolden, supplied by the site owner for this portfolio. Component library geometry: KiCad community, installed KiCad 10 libraries. The library's CC BY-SA 4.0 license includes an exception for electronic designs and files generated from those designs. This is an assembled board visualization, not a standalone library redistribution: https://www.kicad.org/libraries/license/.

Package references: https://www.st.com/en/microcontrollers-microprocessors/stm32wle5cc.html and https://www.analog.com/en/products/adm7170.html.
