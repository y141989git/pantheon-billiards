# Third-party codec sources

The export tool uses unmodified MediaBunny 1.66.5 and optionally its AAC-LC
encoder extension of the same version under MPL 2.0. The optional encoder
includes an unmodified FFmpeg AAC build subject to LGPL 2.1 or later. No GPL
or non-free FFmpeg components are enabled. See the accompanying license texts.

Published packages with package source:

- MediaBunny 1.66.5: https://registry.npmjs.org/mediabunny/-/mediabunny-1.66.5.tgz
- AAC encoder extension 1.66.5: https://registry.npmjs.org/@mediabunny/aac-encoder/-/aac-encoder-1.66.5.tgz
- Corresponding FFmpeg source (unmodified, commit 60a2818f76dcd1fee3155b1791304af104a0fc1b):
  https://github.com/FFmpeg/FFmpeg/archive/60a2818f76dcd1fee3155b1791304af104a0fc1b.tar.gz
- Upstream project sources: https://github.com/Vanilagy/mediabunny/tree/v1.66.5
- Build and provenance instructions for the FFmpeg binary: see MEDIABUNNY-AAC-BUILD.md.

Codec modules and any WASM compile and run in the current browser. There is
no recording server or upload of video/audio frames.
