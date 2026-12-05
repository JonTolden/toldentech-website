# DAQ Lite visualization assets

## Source and dimensions

The board geometry is derived from Jon Tolden's supplied `DAQ Lite.zip`, specifically `DAQ Lite/DAQ Lite.kicad_pcb`. The original design files were not changed. KiCad 10 exported the component placement, tracks, vias, copper pads/zones, silkscreen, drilled holes, and rounded board outline.

The board outline is 90 x 65 mm, the nominal thickness is 1.6 mm, and the design has six copper layers and 192 footprints (including mounting holes and test points). The GLB uses metres with +Y up and the PCB in the XZ plane. The board center is the XZ origin; components extend beyond the board outline.

## Component models and presentation limits

Installed KiCad library STEP models are retained where available. Missing custom-library models were supplemented with matching standard packages, aligned against the source pad coordinates. The USB-C and JST connector models match the specific connector series.

The ADS114S08B package, microSD connector, and three thermocouple sockets use simplified dimensioned envelopes where matching STEP geometry was unavailable. The microSD envelope uses the manufacturer's 14.6 x 13.8 x 1.9 mm dimensions. Thermocouple sockets follow the supplied 20.5 x 16.6 mm footprint outline and the manufacturer's ANSI Type K yellow color; their 8 mm modeled height is illustrative. Fine connector details and contact cavities are not represented. These are portfolio visualizations, not manufacturing models.

The native soldermask export produced no surfaces for this design. A muted green presentation material was applied to the exported board/copper geometry; it does not assert a fabricated board's finish. Component positions and routing geometry remain source-derived.

## Optimization and loading

All static component transforms were baked into board coordinates and CAD faces merged globally by material, reducing the model from 474 to 24 draw calls. Component reference positions remain in the GLB's metadata; project hotspots remain in `board-metadata.json`, including equivalent `analog` and `adc` keys. The board is rendered as one rigid model.

Vertex positions are quantized to 2 micrometres and normals to signed bytes. Meshopt compression reduces the GLB to approximately 2.98 MB. Load with `GLTFLoader.setMeshoptDecoder(MeshoptDecoder)`. The model was decoded and checked using the Khronos glTF Validator with zero errors and zero warnings. A before/after render comparison confirmed the same appearance: mean absolute channel difference 0.109 on a 0-255 scale, with only 0.0084% of pixels differing by more than 32 in any channel, primarily at rasterized edges.

`board-poster.webp` is a static software render of the same prepared geometry for loading and WebGL fallback. `board-metadata.json` records dimensions and reference hotspots.

## Attribution and references

- Electronic design: Jon Tolden; files supplied by the site owner for this portfolio.
- Component library geometry: the KiCad community, installed KiCad 10 libraries. KiCad's libraries use CC BY-SA 4.0 with an exception for electronic designs and files generated from those designs. This asset is an assembled board visualization, not a redistributed standalone library collection. See https://www.kicad.org/libraries/license/.
- MicroSD envelope dimensions: https://www.sameskydevices.com/product/interconnect/connectors/memory-card-connectors/sd-card-connectors/msd-10-c.
- Thermocouple connector identity/color: https://www.labfacility.com/product_pdf/download/pdf/id/578.

The archive's older PDF schematic should not be used as the authoritative source for this PCB revision; the project evidence review handles that discrepancy separately.
