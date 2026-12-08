# SKELETON — cấu trúc mã nguồn

> **Sinh tự động** bởi `node scripts/sync-docs.mjs` — không sửa tay (mọi chỉnh sửa sẽ bị ghi đè). Quét `packages/*/src`, `apps/*/src` (chữ ký công khai) và `bin/`, `scripts/` (tóm tắt). Mô tả mỗi tệp lấy từ **dòng chú thích đầu tệp**; mô tả mỗi hàm lấy từ chú thích ngay phía trên. Thiếu thì thêm vào mã rồi chạy lại.

## 1. Cây thư mục

```text
dawviz/
├─ apps/
│  ├─ parser-lab/   # trang thử parser (HTML + Worker)
│  │  ├─ index.html
│  │  └─ parser-worker.js
│  └─ web/   # ứng dụng React (Vite, Tailwind, Framer Motion)
│     ├─ public/
│     │  ├─ fonts/
│     │  │  ├─ OFL-JetBrainsMono.txt
│     │  │  ├─ OFL-SMuFL-Steinberg.txt
│     │  │  ├─ OFL-SpaceGrotesk.txt
│     │  │  ├─ space-grotesk-latin-300-normal.woff2
│     │  │  ├─ space-grotesk-latin-400-normal.woff2
│     │  │  ├─ space-grotesk-latin-700-normal.woff2
│     │  │  ├─ space-grotesk-latin-ext-300-normal.woff2
│     │  │  ├─ space-grotesk-latin-ext-400-normal.woff2
│     │  │  ├─ space-grotesk-latin-ext-700-normal.woff2
│     │  │  ├─ space-grotesk-vietnamese-300-normal.woff2
│     │  │  ├─ space-grotesk-vietnamese-400-normal.woff2
│     │  │  └─ space-grotesk-vietnamese-700-normal.woff2
│     │  ├─ icons/
│     │  │  ├─ icon-dark-16.png
│     │  │  ├─ icon-dark-180.png
│     │  │  ├─ icon-dark-192.png
│     │  │  ├─ icon-dark-32.png
│     │  │  ├─ icon-dark-48.png
│     │  │  ├─ icon-dark-512.png
│     │  │  ├─ icon-dark-maskable-512.png
│     │  │  ├─ icon-light-16.png
│     │  │  ├─ icon-light-180.png
│     │  │  ├─ icon-light-192.png
│     │  │  ├─ icon-light-32.png
│     │  │  ├─ icon-light-48.png
│     │  │  ├─ icon-light-512.png
│     │  │  └─ icon-light-maskable-512.png
│     │  ├─ samples/
│     │  │  └─ demo.rpp
│     │  ├─ logo-dark.svg
│     │  ├─ logo-light.svg
│     │  └─ theme-boot.js
│     ├─ src/
│     │  ├─ components/
│     │  │  ├─ AnimationInspector.tsx
│     │  │  ├─ AspectSwitch.tsx
│     │  │  ├─ AudioPanel.tsx
│     │  │  ├─ BackgroundSection.tsx
│     │  │  ├─ Barcode.tsx
│     │  │  ├─ CameraSection.tsx
│     │  │  ├─ CloneSection.tsx
│     │  │  ├─ ColorField.tsx
│     │  │  ├─ CompactGroup.tsx
│     │  │  ├─ ConfirmDialog.tsx
│     │  │  ├─ DeviceLatency.tsx
│     │  │  ├─ DeviceNotice.tsx
│     │  │  ├─ DiscreteValue.tsx
│     │  │  ├─ DrawLayer.tsx
│     │  │  ├─ EaseGraph.tsx
│     │  │  ├─ EaseSelect.tsx
│     │  │  ├─ EaseThumb.tsx
│     │  │  ├─ Editor.tsx
│     │  │  ├─ EditorOverlay.tsx
│     │  │  ├─ EffectsSection.tsx
│     │  │  ├─ ExportDialog.tsx
│     │  │  ├─ ExprEditor.tsx
│     │  │  ├─ FileDrop.tsx
│     │  │  ├─ FrameSizeFields.tsx
│     │  │  ├─ GraphEditor.tsx
│     │  │  ├─ HistoryMenu.tsx
│     │  │  ├─ Icons.tsx
│     │  │  ├─ Inspector.tsx
│     │  │  ├─ KeyframeTimeline.tsx
│     │  │  ├─ LaneScroll.tsx
│     │  │  ├─ LanguageSelect.tsx
│     │  │  ├─ LayerMenu.tsx
│     │  │  ├─ LayerTimeline.tsx
│     │  │  ├─ LibraryPanel.tsx
│     │  │  ├─ LiveLayout.tsx
│     │  │  ├─ MissingMidiPanel.tsx
│     │  │  ├─ NoteTransitionEditor.tsx
│     │  │  ├─ Notices.tsx
│     │  │  ├─ NumberField.tsx
│     │  │  ├─ OptionField.tsx
│     │  │  ├─ PackPreviewDialog.tsx
│     │  │  ├─ PalettePanel.tsx
│     │  │  ├─ PanelChrome.tsx
│     │  │  ├─ PitchField.tsx
│     │  │  ├─ PlaceStyleDialog.tsx
│     │  │  ├─ PsdDialog.tsx
│     │  │  ├─ QuickMusic.tsx
│     │  │  ├─ SceneCanvas.tsx
│     │  │  ├─ SceneStrip.tsx
│     │  │  ├─ SchemaPanel.tsx
│     │  │  ├─ Select.tsx
│     │  │  ├─ SessionSettings.tsx
│     │  │  ├─ SettingsSearch.tsx
│     │  │  ├─ SharePreset.tsx
│     │  │  ├─ SliderField.tsx
│     │  │  ├─ SongFold.tsx
│     │  │  ├─ SpectrumPathPicker.tsx
│     │  │  ├─ Splitter.tsx
│     │  │  ├─ Stage.tsx
│     │  │  ├─ StatusIcon.tsx
│     │  │  ├─ StylePanel.tsx
│     │  │  ├─ TempoPanel.tsx
│     │  │  ├─ TextDialog.tsx
│     │  │  ├─ TextPanel.tsx
│     │  │  ├─ ThemeSelect.tsx
│     │  │  ├─ TimeField.tsx
│     │  │  ├─ TimelinePanel.tsx
│     │  │  ├─ TimeSections.tsx
│     │  │  ├─ TrackPanel.tsx
│     │  │  ├─ Transport.tsx
│     │  │  ├─ VideoStyles.tsx
│     │  │  └─ WidgetSettings.tsx
│     │  ├─ i18n/
│     │  │  └─ I18nProvider.tsx
│     │  ├─ lib/
│     │  │  ├─ notation/
│     │  │  │  ├─ buildNotation.ts
│     │  │  │  ├─ engrave.ts
│     │  │  │  ├─ glyphTable.ts
│     │  │  │  ├─ key.ts
│     │  │  │  ├─ notationClient.ts
│     │  │  │  ├─ notationFonts.generated.ts
│     │  │  │  ├─ notationWorker.ts
│     │  │  │  ├─ recordingContext.ts
│     │  │  │  ├─ sceneNotation.ts
│     │  │  │  ├─ useNotation.ts
│     │  │  │  └─ userFont.ts
│     │  │  ├─ a11y.ts
│     │  │  ├─ agentApi.test.ts
│     │  │  ├─ agentApi.ts
│     │  │  ├─ animateFields.test.ts
│     │  │  ├─ animateFields.ts
│     │  │  ├─ animDiff.test.ts
│     │  │  ├─ animDiff.ts
│     │  │  ├─ ase.test.ts
│     │  │  ├─ ase.ts
│     │  │  ├─ assetsRuntime.ts
│     │  │  ├─ audioAsset.test.ts
│     │  │  ├─ audioAsset.ts
│     │  │  ├─ audioEngine.test.ts
│     │  │  ├─ audioEngine.ts
│     │  │  ├─ audioLength.test.ts
│     │  │  ├─ audioLength.ts
│     │  │  ├─ audioLimits.ts
│     │  │  ├─ audioMap.test.ts
│     │  │  ├─ audioMap.ts
│     │  │  ├─ audioPeaks.test.ts
│     │  │  ├─ audioPeaks.ts
│     │  │  ├─ audioWorkers.ts
│     │  │  ├─ backgroundImage.test.ts
│     │  │  ├─ backgroundImage.ts
│     │  │  ├─ barcode.test.ts
│     │  │  ├─ barcode.ts
│     │  │  ├─ barPosText.test.ts
│     │  │  ├─ barPosText.ts
│     │  │  ├─ calibrationRunner.test.ts
│     │  │  ├─ calibrationRunner.ts
│     │  │  ├─ calibrationSounds.ts
│     │  │  ├─ canvasFilter.ts
│     │  │  ├─ clock.test.ts
│     │  │  ├─ clock.ts
│     │  │  ├─ color.test.ts
│     │  │  ├─ color.ts
│     │  │  ├─ commands.ts
│     │  │  ├─ compLens.ts
│     │  │  ├─ contextMenu.ts
│     │  │  ├─ csp.test.ts
│     │  │  ├─ csp.ts
│     │  │  ├─ designRules.test.ts
│     │  │  ├─ device.test.ts
│     │  │  ├─ device.ts
│     │  │  ├─ dexieBackend.ts
│     │  │  ├─ docSnapshot.test.ts
│     │  │  ├─ docSnapshot.ts
│     │  │  ├─ easeCurve.test.ts
│     │  │  ├─ easeCurve.ts
│     │  │  ├─ editorGeometry.test.ts
│     │  │  ├─ editorGeometry.ts
│     │  │  ├─ elementFields.test.ts
│     │  │  ├─ exportClient.test.ts
│     │  │  ├─ exportClient.ts
│     │  │  ├─ exportDiagnostics.test.ts
│     │  │  ├─ exportDiagnostics.ts
│     │  │  ├─ exportEngine.test.ts
│     │  │  ├─ exportEngine.ts
│     │  │  ├─ exportFastStart.test.ts
│     │  │  ├─ exportLock.test.ts
│     │  │  ├─ exportLock.ts
│     │  │  ├─ exportOutput.ts
│     │  │  ├─ exportPlan.test.ts
│     │  │  ├─ exportPlan.ts
│     │  │  ├─ exportProtocol.ts
│     │  │  ├─ exportStats.test.ts
│     │  │  ├─ exportStats.ts
│     │  │  ├─ exportWorker.ts
│     │  │  ├─ exprAssist.test.ts
│     │  │  ├─ exprAssist.ts
│     │  │  ├─ exprGuard.test.ts
│     │  │  ├─ exprGuard.ts
│     │  │  ├─ externalMidi.test.ts
│     │  │  ├─ externalMidi.ts
│     │  │  ├─ flip.test.ts
│     │  │  ├─ flip.ts
│     │  │  ├─ fonts.ts
│     │  │  ├─ frameSize.ts
│     │  │  ├─ frameWatchdog.test.ts
│     │  │  ├─ frameWatchdog.ts
│     │  │  ├─ graphEditor.test.ts
│     │  │  ├─ graphEditor.ts
│     │  │  ├─ graphOps.test.ts
│     │  │  ├─ graphOps.ts
│     │  │  ├─ historyLabels.test.ts
│     │  │  ├─ historyLabels.ts
│     │  │  ├─ keyTime.test.ts
│     │  │  ├─ keyTime.ts
│     │  │  ├─ latencyCalibration.test.ts
│     │  │  ├─ latencyCalibration.ts
│     │  │  ├─ layerKeys.test.ts
│     │  │  ├─ layerKeys.ts
│     │  │  ├─ layerName.test.ts
│     │  │  ├─ layerName.ts
│     │  │  ├─ layerScenes.test.ts
│     │  │  ├─ layerTimeline.test.ts
│     │  │  ├─ layerTimeline.ts
│     │  │  ├─ library.test.ts
│     │  │  ├─ library.ts
│     │  │  ├─ masterClock.test.ts
│     │  │  ├─ masterClock.ts
│     │  │  ├─ menuPlacement.test.ts
│     │  │  ├─ notation.test.ts
│     │  │  ├─ notationFont.test.ts
│     │  │  ├─ noteTransitionEdit.test.ts
│     │  │  ├─ noteTransitionEdit.ts
│     │  │  ├─ numberInput.test.ts
│     │  │  ├─ numberInput.ts
│     │  │  ├─ optionLayout.test.ts
│     │  │  ├─ optionLayout.ts
│     │  │  ├─ packPreview.ts
│     │  │  ├─ paintDrag.ts
│     │  │  ├─ palette.test.ts
│     │  │  ├─ palette.ts
│     │  │  ├─ panelLayout.test.ts
│     │  │  ├─ panelLayout.ts
│     │  │  ├─ parseInWorker.ts
│     │  │  ├─ parserClient.test.ts
│     │  │  ├─ parserClient.ts
│     │  │  ├─ peaksClient.ts
│     │  │  ├─ penPath.test.ts
│     │  │  ├─ penPath.ts
│     │  │  ├─ pitchText.test.ts
│     │  │  ├─ pitchText.ts
│     │  │  ├─ playback.test.ts
│     │  │  ├─ playback.ts
│     │  │  ├─ pngSequence.test.ts
│     │  │  ├─ pngSequence.ts
│     │  │  ├─ prefs.test.ts
│     │  │  ├─ prefs.ts
│     │  │  ├─ presetDrag.test.ts
│     │  │  ├─ presetDrag.ts
│     │  │  ├─ presetFile.test.ts
│     │  │  ├─ presetFile.ts
│     │  │  ├─ presetPack.test.ts
│     │  │  ├─ presetPack.ts
│     │  │  ├─ presetPackAssets.test.ts
│     │  │  ├─ problems.test.ts
│     │  │  ├─ problems.ts
│     │  │  ├─ projectPack.test.ts
│     │  │  ├─ projectPack.ts
│     │  │  ├─ psdClient.ts
│     │  │  ├─ psdDoc.ts
│     │  │  ├─ psdImport.test.ts
│     │  │  ├─ psdModel.ts
│     │  │  ├─ psdRead.ts
│     │  │  ├─ quickMusic.test.ts
│     │  │  ├─ quickMusic.ts
│     │  │  ├─ sceneNotation.test.ts
│     │  │  ├─ scratchCanvas.ts
│     │  │  ├─ sectionState.ts
│     │  │  ├─ session.test.ts
│     │  │  ├─ session.ts
│     │  │  ├─ sessionAssets.test.ts
│     │  │  ├─ sessionAssets.ts
│     │  │  ├─ settingsSearch.test.ts
│     │  │  ├─ settingsSearch.ts
│     │  │  ├─ spectrumClient.test.ts
│     │  │  ├─ spectrumClient.ts
│     │  │  ├─ store.test.ts
│     │  │  ├─ store.ts
│     │  │  ├─ storeReact.ts
│     │  │  ├─ tempoRows.test.ts
│     │  │  ├─ tempoRows.ts
│     │  │  ├─ textRef.test.ts
│     │  │  ├─ textRef.ts
│     │  │  ├─ textStyles.test.ts
│     │  │  ├─ textStyles.ts
│     │  │  ├─ textTemplates.test.ts
│     │  │  ├─ textTemplates.ts
│     │  │  ├─ theme.test.ts
│     │  │  ├─ theme.ts
│     │  │  ├─ thumbnails.ts
│     │  │  ├─ timeFormat.ts
│     │  │  ├─ timeline.test.ts
│     │  │  ├─ timeline.ts
│     │  │  ├─ timelineRows.test.ts
│     │  │  ├─ timelineRows.ts
│     │  │  ├─ timeText.test.ts
│     │  │  ├─ timeText.ts
│     │  │  ├─ toTextBox.test.ts
│     │  │  ├─ toTextBox.ts
│     │  │  ├─ trackRanges.test.ts
│     │  │  ├─ trackRanges.ts
│     │  │  ├─ transportKeys.ts
│     │  │  ├─ trustedTypes.ts
│     │  │  ├─ undoKeys.test.ts
│     │  │  ├─ undoKeys.ts
│     │  │  ├─ useElementWidth.ts
│     │  │  ├─ useFlip.ts
│     │  │  ├─ useMenuPlacement.ts
│     │  │  ├─ usePanelLayout.ts
│     │  │  ├─ usePref.test.ts
│     │  │  ├─ usePref.ts
│     │  │  ├─ userPresets.test.ts
│     │  │  ├─ userPresets.ts
│     │  │  ├─ useStageWidth.test.ts
│     │  │  ├─ useStageWidth.ts
│     │  │  ├─ videoScenes.ts
│     │  │  ├─ widgetFields.test.ts
│     │  │  ├─ widgetFields.ts
│     │  │  ├─ widgetPreviews.test.ts
│     │  │  ├─ widgetPreviews.ts
│     │  │  ├─ workspaceStore.test.ts
│     │  │  ├─ workspaceStore.ts
│     │  │  └─ workspaceStyles.ts
│     │  ├─ types/
│     │  │  └─ dawviz.d.ts
│     │  ├─ workers/
│     │  │  ├─ audioPeaks.worker.ts
│     │  │  ├─ export.worker.ts
│     │  │  ├─ notation.worker.ts
│     │  │  ├─ parser.worker.ts
│     │  │  ├─ psd.worker.ts
│     │  │  └─ spectrum.worker.ts
│     │  ├─ App.tsx
│     │  ├─ fontkit.d.ts
│     │  ├─ index.css
│     │  └─ main.tsx
│     ├─ test/
│     │  ├─ addMenuPreview.test.tsx
│     │  ├─ app.test.tsx
│     │  ├─ barcode.test.tsx
│     │  ├─ compactNotice.test.tsx
│     │  ├─ components.test.tsx
│     │  ├─ confirmDialog.test.tsx
│     │  ├─ elementAnim.test.tsx
│     │  ├─ exprEditor.test.tsx
│     │  ├─ exprOff.test.tsx
│     │  ├─ frameTimeout.test.tsx
│     │  ├─ graphHandles.test.tsx
│     │  ├─ layerMenu.test.tsx
│     │  ├─ layerRangeSelect.test.tsx
│     │  ├─ layerTimelineKeys.test.tsx
│     │  ├─ library.test.tsx
│     │  ├─ noteTransitionEditor.test.tsx
│     │  ├─ optionField.test.tsx
│     │  ├─ packPreviewDialog.test.tsx
│     │  ├─ pianoRollLook.test.tsx
│     │  ├─ placeStyle.test.tsx
│     │  ├─ previewAtTime.test.tsx
│     │  ├─ sceneRow.test.tsx
│     │  ├─ sceneStrip.test.tsx
│     │  ├─ setup.ts
│     │  ├─ sharePreset.test.tsx
│     │  ├─ spectrumPathPicker.test.tsx
│     │  ├─ textStyles.test.tsx
│     │  └─ uiPolish.test.tsx
│     ├─ DESIGN.md
│     ├─ index.html
│     ├─ package.json
│     ├─ postcss.config.js
│     ├─ tailwind.config.js
│     ├─ tsconfig.json
│     └─ vite.config.ts
├─ assets/
│  ├─ backgrounds/
│  ├─ fonts/
│  └─ README.md
├─ bin/
│  └─ dawparse.mjs
├─ docs/   # tài liệu; xem AI_CONTEXT.md
├─ locales/   # danh mục ngôn ngữ
│  ├─ en.json
│  ├─ index.json
│  ├─ README.md
│  └─ vi.json
├─ packages/
│  ├─ als/   # @dawviz/parser-als: .als/.alp
│  │  ├─ src/
│  │  │  ├─ alp.js
│  │  │  ├─ als.js
│  │  │  └─ index.js
│  │  └─ package.json
│  ├─ binary/   # @dawviz/parser-binary: nhị phân theo JSON schema
│  │  ├─ src/
│  │  │  ├─ binary.js
│  │  │  ├─ builtin-schemas.js
│  │  │  └─ index.js
│  │  └─ package.json
│  ├─ core/   # @dawviz/parser-core: lỗi, giới hạn, ZIP/XML, tempo, AST, automation
│  │  ├─ src/
│  │  │  ├─ ast.js
│  │  │  ├─ automation.js
│  │  │  ├─ bytes.js
│  │  │  ├─ compare.js
│  │  │  ├─ errors.js
│  │  │  ├─ index.js
│  │  │  ├─ limits.js
│  │  │  ├─ tempo.js
│  │  │  ├─ xml.js
│  │  │  └─ zip.js
│  │  └─ package.json
│  ├─ dawproject/   # @dawviz/parser-dawproject
│  │  ├─ src/
│  │  │  ├─ dawproject.js
│  │  │  └─ index.js
│  │  └─ package.json
│  ├─ expr/
│  │  ├─ src/
│  │  │  ├─ compile.ts
│  │  │  ├─ index.ts
│  │  │  ├─ parse.ts
│  │  │  └─ signatures.ts
│  │  ├─ test/
│  │  │  └─ expr.test.ts
│  │  ├─ package.json
│  │  └─ tsconfig.json
│  ├─ i18n/   # @dawviz/i18n
│  │  ├─ src/
│  │  │  └─ index.js
│  │  └─ package.json
│  ├─ midi/   # @dawviz/parser-midi: .mid
│  │  ├─ src/
│  │  │  ├─ index.js
│  │  │  └─ midi.js
│  │  └─ package.json
│  ├─ parser/   # @dawviz/parser: cổng vào (detect/probe/parse)
│  │  ├─ src/
│  │  │  └─ index.js
│  │  └─ package.json
│  ├─ render-core/   # @dawviz/render-core: khung hình = hàm của t
│  │  ├─ src/
│  │  │  ├─ notation/
│  │  │  │  ├─ draw.ts
│  │  │  │  ├─ quantize.ts
│  │  │  │  ├─ spelling.ts
│  │  │  │  ├─ types.ts
│  │  │  │  └─ widget.ts
│  │  │  ├─ animation.ts
│  │  │  ├─ audioFeatures.ts
│  │  │  ├─ background.ts
│  │  │  ├─ blend.ts
│  │  │  ├─ brightness.ts
│  │  │  ├─ camera.ts
│  │  │  ├─ clone.ts
│  │  │  ├─ color.ts
│  │  │  ├─ comp.ts
│  │  │  ├─ curve.ts
│  │  │  ├─ dashboard.ts
│  │  │  ├─ degree.ts
│  │  │  ├─ draw.ts
│  │  │  ├─ effects.ts
│  │  │  ├─ elementPath.ts
│  │  │  ├─ elements.ts
│  │  │  ├─ exprLayers.ts
│  │  │  ├─ fontMetrics.generated.ts
│  │  │  ├─ fonts.ts
│  │  │  ├─ glow.ts
│  │  │  ├─ hud.ts
│  │  │  ├─ image.ts
│  │  │  ├─ index.ts
│  │  │  ├─ insight.ts
│  │  │  ├─ keyDetect.ts
│  │  │  ├─ keyframes.ts
│  │  │  ├─ keyHall.ts
│  │  │  ├─ loudness.ts
│  │  │  ├─ matte.ts
│  │  │  ├─ motion.ts
│  │  │  ├─ music.ts
│  │  │  ├─ musicAnalysis.ts
│  │  │  ├─ naming.ts
│  │  │  ├─ noteEnvelope.ts
│  │  │  ├─ noteGrid.ts
│  │  │  ├─ notes.ts
│  │  │  ├─ noteTransition.ts
│  │  │  ├─ noteTransitionCustom.ts
│  │  │  ├─ packPreview.ts
│  │  │  ├─ parenting.ts
│  │  │  ├─ parser-core.d.ts
│  │  │  ├─ particles.ts
│  │  │  ├─ pianoroll.ts
│  │  │  ├─ placeholders.ts
│  │  │  ├─ prims.ts
│  │  │  ├─ render.ts
│  │  │  ├─ rough.ts
│  │  │  ├─ scene.ts
│  │  │  ├─ shape.ts
│  │  │  ├─ snap.ts
│  │  │  ├─ spectrum.ts
│  │  │  ├─ stems.ts
│  │  │  ├─ style.ts
│  │  │  ├─ text.ts
│  │  │  ├─ textAnimator.ts
│  │  │  ├─ thumbnail.ts
│  │  │  ├─ types.ts
│  │  │  ├─ typography.ts
│  │  │  ├─ vectorscope.ts
│  │  │  ├─ visibility.ts
│  │  │  ├─ widgetMotion.ts
│  │  │  └─ widgetPreview.ts
│  │  ├─ test/
│  │  │  ├─ chordKpi/
│  │  │  │  ├─ corpus.ts
│  │  │  │  └─ score.ts
│  │  │  ├─ fixtures/   # tệp mẫu
│  │  │  ├─ golden/
│  │  │  │  └─ paper-1x1.json
│  │  │  ├─ animate-scale.test.ts
│  │  │  ├─ animation.test.ts
│  │  │  ├─ audioFeatures.test.ts
│  │  │  ├─ automation-lanes.test.ts
│  │  │  ├─ background.test.ts
│  │  │  ├─ barpages.test.ts
│  │  │  ├─ blend.test.ts
│  │  │  ├─ bounce.test.ts
│  │  │  ├─ camera.test.ts
│  │  │  ├─ chord-consistency.test.ts
│  │  │  ├─ chord-kpi.test.ts
│  │  │  ├─ clone.test.ts
│  │  │  ├─ color.test.ts
│  │  │  ├─ comp.test.ts
│  │  │  ├─ curve.test.ts
│  │  │  ├─ dashboard.test.ts
│  │  │  ├─ effects.test.ts
│  │  │  ├─ elements.test.ts
│  │  │  ├─ expr.test.ts
│  │  │  ├─ exprLayers.test.ts
│  │  │  ├─ fonts.test.ts
│  │  │  ├─ glow.test.ts
│  │  │  ├─ helpers.ts
│  │  │  ├─ hud.test.ts
│  │  │  ├─ inert-props.test.ts
│  │  │  ├─ insight.test.ts
│  │  │  ├─ keyHall.test.ts
│  │  │  ├─ legacy.test.ts
│  │  │  ├─ lufs.test.ts
│  │  │  ├─ matte.test.ts
│  │  │  ├─ motion.test.ts
│  │  │  ├─ musicAnalysis.test.ts
│  │  │  ├─ notation.test.ts
│  │  │  ├─ note-gradient.test.ts
│  │  │  ├─ noteGrid.test.ts
│  │  │  ├─ packPreview.test.ts
│  │  │  ├─ paper.test.ts
│  │  │  ├─ parenting.test.ts
│  │  │  ├─ particles.test.ts
│  │  │  ├─ pianoroll-custom.test.ts
│  │  │  ├─ placeholders.test.ts
│  │  │  ├─ preset.test.ts
│  │  │  ├─ presets.test.ts
│  │  │  ├─ render-core.test.ts
│  │  │  ├─ rotate.test.ts
│  │  │  ├─ rough.test.ts
│  │  │  ├─ scene.test.ts
│  │  │  ├─ shape.test.ts
│  │  │  ├─ snap.test.ts
│  │  │  ├─ spectrum.test.ts
│  │  │  ├─ stems.test.ts
│  │  │  ├─ textAnimator.test.ts
│  │  │  ├─ textBoxLines.test.ts
│  │  │  ├─ typography.test.ts
│  │  │  ├─ vectorscope.test.ts
│  │  │  ├─ visibility.test.ts
│  │  │  ├─ widgetmotion.test.ts
│  │  │  └─ widgetPreview.test.ts
│  │  ├─ package.json
│  │  └─ tsconfig.json
│  ├─ rpp/   # @dawviz/parser-rpp: Reaper .rpp
│  │  ├─ src/
│  │  │  ├─ index.js
│  │  │  └─ rpp.js
│  │  └─ package.json
│  └─ README.md
├─ plugins/
│  └─ dawviz/
│     ├─ skills/
│     │  └─ dawviz/
│     │     ├─ examples/
│     │     │  ├─ intro-precomp-16x9.json
│     │     │  ├─ section-cards-9x16.json
│     │     │  └─ showcase-16x9.json
│     │     ├─ references/
│     │     │  ├─ api.md
│     │     │  ├─ gui.md
│     │     │  └─ preset.md
│     │     ├─ scripts/
│     │     │  ├─ dawviz.mjs
│     │     │  └─ package.json
│     │     └─ SKILL.md
│     └─ README.md
├─ presets/
│  ├─ examples/
│  │  └─ text-styles-demo.json
│  ├─ note-style/
│  │  ├─ flat.json
│  │  ├─ neon.json
│  │  ├─ outline.json
│  │  ├─ rainbow-pitch.json
│  │  └─ soft-bars.json
│  ├─ scene/
│  │  ├─ paper-16x9.json
│  │  └─ paper-1x1.json
│  ├─ schema/
│  │  ├─ note-style.schema.json
│  │  ├─ preset-pack.schema.json
│  │  └─ scene.schema.json
│  ├─ index.json
│  └─ README.md
├─ references/
│  └─ README.md
├─ schemas/
├─ scripts/
│  ├─ a11y/
│  │  └─ run.mjs
│  ├─ chord-kpi/
│  │  └─ run.mjs
│  ├─ community/
│  │  ├─ antispam.mjs
│  │  ├─ build-index.mjs
│  │  ├─ community.test.mjs
│  │  ├─ dco-check.mjs
│  │  ├─ index.test.mjs
│  │  └─ stage-catalog.mjs
│  ├─ docs-site/
│  │  ├─ assets/
│  │  │  ├─ app.js
│  │  │  └─ style.css
│  │  ├─ build.mjs
│  │  ├─ config.json
│  │  ├─ markdown.mjs
│  │  ├─ markdown.test.mjs
│  │  └─ slug.mjs
│  ├─ e2e/
│  │  ├─ m4-browsers.mjs
│  │  └─ transport-focus.mjs
│  ├─ notation/
│  │  ├─ lib/
│  │  │  └─ loadAst.mjs
│  │  ├─ bench-scroll.mjs
│  │  ├─ build-file.mjs
│  │  ├─ e2e.mjs
│  │  ├─ grid-stats.mjs
│  │  ├─ make-short-mid.mjs
│  │  ├─ quantize-check.mjs
│  │  └─ README.md
│  ├─ perf/
│  │  ├─ frame-bench.ts
│  │  └─ run.mjs
│  ├─ preset-check/
│  │  ├─ check.mjs
│  │  ├─ check.test.mjs
│  │  ├─ cli.mjs
│  │  ├─ encoders.test.mjs
│  │  ├─ gif.mjs
│  │  ├─ png.mjs
│  │  ├─ preview.mjs
│  │  ├─ preview.test.mjs
│  │  └─ skill.test.mjs
│  ├─ references/
│  │  ├─ fetch.sh
│  │  └─ shot.mjs
│  ├─ third-party-licenses/
│  │  ├─ brotli.txt
│  │  ├─ dfa.txt
│  │  └─ README.md
│  ├─ bundle.mjs
│  ├─ check-i18n.mjs
│  ├─ gen-builtin-schemas.mjs
│  ├─ gen-font-metrics.mjs
│  ├─ gen-notation-fonts.mjs
│  ├─ gen-third-party.mjs
│  ├─ rewrite-imports.mjs
│  ├─ split_doc.py
│  └─ sync-docs.mjs
├─ test/   # test của thư viện parser
│  ├─ fixtures/   # tệp mẫu
│  ├─ als.test.js
│  ├─ binary-closed.test.js
│  ├─ binary.test.js
│  ├─ cubase.test.js
│  ├─ cues-automation.test.js
│  ├─ dawproject.test.js
│  ├─ detect-bundle.test.js
│  ├─ flp.test.js
│  ├─ helpers.mjs
│  ├─ i18n.test.js
│  ├─ logic.test.js
│  ├─ midi-alp.test.js
│  ├─ protools.test.js
│  └─ rpp.test.js
├─ AI_CONTEXT.md
├─ ARCHITECTURE.md
├─ CONTRIBUTING.md
├─ CONTRIBUTING.vi.md
├─ CREDITS.md
├─ CREDITS.vi.md
├─ LICENSE
├─ package.json
├─ PRODUCT.md
├─ PROGRESS.md
├─ README.md
├─ README.vi.md
└─ SKELETON.md
```

## 2. Mã nguồn và chữ ký công khai

### packages/als — @dawviz/parser-als: .als/.alp

#### `packages/als/src/alp.js`

Ableton Live Pack (.alp).

```text
function pickMainAls(entries)   // Chọn file .als chính trong ZIP: ưu tiên ngoài cùng (ít thư mục nhất), rồi lớn nhất.
async function listAlp(buffer, options = {})   // Liệt kê các file .als trong gói để người dùng chọn (không dựng AST đầy đủ). Trả { container, files:[{index, n…
async function parseAlp(buffer, options = {})
```

#### `packages/als/src/als.js`

Ableton Live (.als): XML thuần HOẶC XML nén Gzip. Nhận dạng bằng magic bytes, không dựa vào phần mở rộng.

```text
async function parseAls(buffer, options = {})
const decodeAbletonTimeSig = (v) =>   // Enum nhịp của Live: 201 = 4/4. numerator = v%99 + 1; denominator = 2^floor(v/99) [VERIFY: suy từ 1 mẫu + công…
function parseAlsText(text, options = {})
async function alsInventory(buffer, options = {})   // Kiểm kê đường dẫn XML của file .als (đã bỏ Devices/AudioTrack...): dùng để đối chiếu [VERIFY] với file thật.
```

#### `packages/als/src/index.js`

Cổng vào của @dawviz/parser-als: parseAls, parseAlp, listAlp, alsInventory.

```text
re-export { parseAls, parseAlsText, decodeAbletonTimeSig, alsInventory } from './als.js'
re-export { parseAlp, listAlp, pickMainAls } from './alp.js'
```

### packages/binary — @dawviz/parser-binary: nhị phân theo JSON schema

#### `packages/binary/src/binary.js`

Parser nhị phân khai báo: một file JSON mô tả cấu trúc byte + cách ánh xạ sang UnifiedProjectAST.

```text
function validateSchema(schema)   // ======================= kiểm tra schema =======================
function readBinary(buffer, schema, options = {})
function matchSchema(fileName, u8, schemas = [])   // Chọn schema theo phần mở rộng + magic.
function globMatch(pat, s)   // ======================= container ZIP ======================= Khớp đường dẫn: * = một đoạn (không '/'), ** = …
async function parseBinaryWithSchema(buffer, schema, options = {})   // ======================= ánh xạ sang AST =======================
```

#### `packages/binary/src/builtin-schemas.js`

GENERATED bởi scripts/gen-builtin-schemas.mjs từ schemas/*.schema.json — không sửa tay.

```text
const SCHEMA_FLP   // GENERATED bởi scripts/gen-builtin-schemas.mjs từ schemas/*.schema.json — không sửa tay. Schema nhị phân dựng …
const SCHEMA_PROTOOLS
const SCHEMA_LOGIC
const SCHEMA_CUBASE
const BUILTIN_SCHEMAS
```

#### `packages/binary/src/index.js`

Cổng vào của @dawviz/parser-binary: đọc tệp nhị phân theo JSON schema.

```text
re-export { parseBinaryWithSchema, readBinary, validateSchema, matchSchema, globMatch } from './binary.js'
re-export { BUILTIN_SCHEMAS } from './builtin-schemas.js'
```

### packages/core — @dawviz/parser-core: lỗi, giới hạn, ZIP/XML, tempo, AST, automation

#### `packages/core/src/ast.js`

Dựng + xác thực UnifiedProjectAST (REQ-AST-01). Mọi parser đều đi qua buildAST.

```text
const pitchName = (p) =>
function createPairer()   // Ghép cặp Note-On/Off theo FIFO cho mỗi khóa (REQ-PARSER-04). Dùng cho MIDI và Reaper.
function buildAST(inp, opts = {})
function parsePositionText(text, { unit = 'time', numerator = 4, denominator = 4 } = {})   // Đọc vị trí người dùng gõ theo cách các DAW hiển thị, trả { timeSeconds } hoặc { beat } (dùng cho tempoOverrid…
function parseTimeSignature(text)   // Đọc dấu nhịp dạng "4/4", "3/4", "6/8", "12/8", "7/8", "5/4". Tử 1–64, mẫu số ∈ {1,2,4,8,16,32}. Trả { num, de…
function resolveTempoRows(rows, { unit = 'time', base = { num: 4, den: 4 } } = {})   // Đổi các dòng người dùng nhập thành điểm cho tempoOverride. rows: [{ pos, bpm, sig? }]; pos theo `unit` (xem p…
function normalizeTempoOverride(o)
```

#### `packages/core/src/automation.js`

Đường tự động hoá (automation) của track: âm lượng, pan, mute. Dùng cho hiệu ứng như "track sáng hơn khi âm lượng to hơn" (SRS REQ-GRAPHICS-06).

```text
const FADER_EXP
const gainToDb = (g) =>
const dbToGain = (db) =>
function shapeCurve(a, shape, tension = 0)   // Hệ số dạng đường cong (0..1) cho đoạn bắt đầu bằng điểm có `shape`/`tension`.
function sampleLane(lane, tick)   // Giá trị của lane tại `tick` (miền thô của lane: gain tuyến tính / pan / mute). Trước điểm đầu và sau điểm cuố…
function volumeToUnit(gain, { floorDb = -36, ceilDb = 0 } = {})   // Đổi âm lượng (gain tuyến tính) thành độ sáng 0..1 để ứng dụng dùng: dB ≤ floorDb → 0, ≥ ceilDb → 1, tuyến tín…
```

#### `packages/core/src/bytes.js`

Tiện ích byte: ép về Uint8Array, nhận dạng magic bytes, giải nén có trần (chống zip bomb), giải mã UTF-8.

```text
const toU8 = (b) =>
function sniff(u8)   // Nhận dạng theo magic bytes (REQ-UI-01).
async function inflateLimited(u8, format, limits, label = 'dữ liệu')   // Giải nén streaming, đếm byte thực tế (không tin header) — chống zip-bomb.
function decodeUtf8(u8)
```

#### `packages/core/src/compare.js`

So sánh hai AST (KPI-01 / AT-01): AST từ parser vs AST từ MIDI xuất ra bởi chính DAW.

```text
function compareAST(a, b, opts = {})   // Dung sai mặc định = 1 tick của độ phân giải THÔ hơn trong hai nguồn (quy về 960). Ví dụ MIDI tham chiếu 96 PP…
```

#### `packages/core/src/errors.js`

Mã lỗi theo SRS mục 8 (ERR_*). Mọi parser chỉ ném DawParseError.

```text
class DawParseError extends Error   // Mã lỗi theo SRS mục 8 (ERR_*). Mọi parser chỉ ném DawParseError.
  constructor(code, message, details)
const fail = (code, message, details) =>
const warn = (list, code, message, details) =>   // Cảnh báo không làm dừng parse. { code, message, details? }
```

#### `packages/core/src/index.js`

Cổng vào của @dawviz/parser-core: gom lỗi, giới hạn, byte, ZIP, XML, tempo, AST, so sánh, automation.

```text
re-export * from './errors.js'
re-export * from './limits.js'
re-export * from './bytes.js'
re-export * from './zip.js'
re-export * from './xml.js'
re-export * from './tempo.js'
re-export * from './ast.js'
re-export * from './compare.js'
re-export * from './automation.js'
```

#### `packages/core/src/limits.js`

REQ-PARSER-00 [PROVISIONAL]. Có thể ghi đè qua options.limits.

```text
const DEFAULT_LIMITS   // REQ-PARSER-00 [PROVISIONAL]. Có thể ghi đè qua options.limits.
const resolveLimits = (o) =>
```

#### `packages/core/src/tempo.js`

TempoMap (D-08): tick là nguồn sự thật, giây là giá trị suy ra. PPQ nội bộ = 960.

```text
const PPQ   // TempoMap (D-08): tick là nguồn sự thật, giây là giá trị suy ra. PPQ nội bộ = 960.
function makeTempoMap(points)   // points: [{tick, bpm, num?, den?}] -> TempoPoint[] có timeSeconds. Điểm trùng tick: điểm sau thắng.
const tickToSec = (map, tick) =>
const secToTick = (map, sec) =>   // Trả số thực (không làm tròn); nơi gọi tự Math.round.
function mergeTempoAndSig(tempos, sigs, defaults = { bpm: 120, num: 4, den: 4 })   // Gộp điểm tempo và điểm nhịp (time signature) độc lập thành các điểm {tick,bpm,num,den}.
function rampToSteps(t0, b0, t1, b1, stepTicks = PPQ / 2, maxSteps = 256)   // Xấp xỉ dốc tempo tuyến tính (b0 -> b1 trong [t0,t1) tick) bằng các bậc. Nguồn khai báo dốc mới dùng (SRS REQ-…
```

#### `packages/core/src/xml.js`

XML scanner nhanh, không DOM, không mạng, không mở rộng entity tùy biến (an toàn trước XXE/billion-laughs).

```text
function parseXml(text, opts = {})
const kid = (n, name) =>   // ---- truy cập nhanh
const kids = (n, name) =>
const at = (n, path) =>
const val = (n, path, def, attr = 'Value') =>   // Giá trị thuộc tính (mặc định "Value") của nút tại path.
const num = (n, path, def) =>
function* descendants(n, name)
function pathInventory(root, { maxDepth = 12 } = {})   // Kiểm kê đường dẫn: mỗi đường dẫn duy nhất -> số lần xuất hiện + thuộc tính mẫu. Dùng để đối chiếu [VERIFY] vớ…
const formatInventory = (inv) =>
```

#### `packages/core/src/zip.js`

Đọc ZIP tối thiểu, không phụ thuộc. Chỉ giải nén entry được yêu cầu (gói .alp có thể chứa hàng trăm MB sample).

```text
function readZipDirectory(u8, limits)
async function extractEntry(u8, entry, limits)
const findEntry = (entries, name) =>
```

### packages/dawproject — @dawviz/parser-dawproject

#### `packages/dawproject/src/dawproject.js`

DAWproject (.dawproject = ZIP + project.xml + metadata.xml; do Bitwig, Studio One, Cubase... xuất). REQ-PARSER-03.

```text
async function parseDawproject(buffer, options = {})
function parseDawprojectXml(xmlText, options = {})
async function dawprojectInventory(buffer, options = {})   // Kiểm kê đường dẫn XML của project.xml trong .dawproject (đối chiếu [VERIFY] với file thật).
```

#### `packages/dawproject/src/index.js`

Cổng vào của @dawviz/parser-dawproject.

```text
re-export { parseDawproject, parseDawprojectXml, dawprojectInventory } from './dawproject.js'
```

### packages/expr

#### `packages/expr/src/compile.ts`

Kiểm ngữ nghĩa + "biên dịch" thành cây closure (AD-13, EXPRESSIONS §3–4). KHÔNG sinh chuỗi JavaScript, không eval/new Function.

```text
type Type
interface Color   // Màu: sRGB 0..1 + alpha. Vec2: x, y. Biểu thức chỉ thấy các giá trị này, không thấy đối tượng nào của ứng dụng.
interface Vec
type Value
interface Budget   // Ngân sách bước dùng chung (vd. cả một khung hình, EXPRESSIONS §3.4: 2.000.000). Hết thì ném ERR_EXPR_BUDGET.
const FRAME_BUDGET
interface EvalCtx   // Dữ liệu một lần đánh giá: biến (bản chụp số), `seed` của phần tử, và các móc tuỳ chọn đọc keyframe/tempo của …
interface CompileOptions
interface Compiled
const colorToHex = (c: Color) =>   // Màu → `#rrggbb` (như Render Core nhận); alpha bỏ.
function hexToColor(h: string): Color | null
const BUILTIN_ARITIES   // Số đối số chấp nhận của từng hàm có sẵn (cho kiểm chữ ký hiển thị và gợi ý).
const BUILTIN_NAMES   // Tên hàm có sẵn (cho gợi ý, tài liệu và kiểm duyệt).
function compile(src: string, opts: CompileOptions): Compiled
function isFiniteValue(v: Value): boolean   // Kết quả hữu hạn? (NaN/∞ hoặc màu/vec có thành phần NaN → người gọi dùng giá trị dự phòng.)
```

#### `packages/expr/src/index.ts`

@dawviz/expr (AD-13, T-29): ngôn ngữ biểu thức an toàn cho thuộc tính widget. Zero-dependency; chạy được ở Node, trình duyệt, Worker và CI.

```text
re-export { ExprError, LIMITS, lex, parse, tokenize, type ExprErrorCode, type LexKind, type LexSpan, type Node, type Program } from './parse.ts'
re-export { CONST_NAMES, KEYWORD_NAMES, SIGNATURES } from './signatures.ts'
```

#### `packages/expr/src/parse.ts`

Tokenizer + parser Pratt viết tay (AD-13, EXPRESSIONS §4). Chỉ nhận ký tự ASCII in được và khoảng trắng; từ chối Unicode lạ và ký tự điều khiển

```text
const LIMITS
type ExprErrorCode
class ExprError extends Error   // Lỗi duy nhất mà package ném ra: có mã và vị trí (ký tự) trong mã nguồn.
  constructor(code: ExprErrorCode, message: string, pos = 0)
function tokenize(src: string): Tok[]
type LexKind   // Loại khoảng của `lex` (tô màu cú pháp ở trình soạn): `call` = tên đứng ngay trước "(", `keyword` = let/true/f…
interface LexSpan
function lex(src: string): LexSpan[]   // Tách từ KHOAN DUNG cho trình soạn (T-29): dùng đúng bộ quét của `tokenize`, nhưng gặp đoạn sai thì ghi một kh…
type Node
interface Program
function parse(src: string): Program
```

#### `packages/expr/src/signatures.ts`

Chữ ký hàm có sẵn để HIỂN THỊ ở trình soạn biểu thức (T-29, gợi ý tự hoàn thành). Chỉ là chuỗi mô tả; kiểm kiểu thật nằm ở compile.ts.

```text
const SIGNATURES   // Tên hàm → các dạng gọi (để hiện trong danh sách gợi ý).
const CONST_NAMES   // Hằng số có sẵn.
const KEYWORD_NAMES   // Từ khoá.
```

### packages/i18n — @dawviz/i18n

#### `packages/i18n/src/index.js`

@dawviz/i18n — đa ngôn ngữ nhỏ, không phụ thuộc, chạy trong trình duyệt/Worker/Node. Xem docs/I18N.md.

```text
function localeChain(tag)   // 'vi-VN' → ['vi-VN','vi']; 'zh_Hant_TW' → ['zh-Hant-TW','zh-Hant','zh']
function matchLocale(wanted, available, fallback = 'en')   // Chọn locale tốt nhất trong `available` cho danh sách ưu tiên `wanted` (vd navigator.languages); không khớp → …
const dirOf = (locale) =>
function parseMessage(src)   // Tách chuỗi thành các mảnh: text | {arg} | {arg, plural, ...}. Ném Error nếu ngoặc không cân.
function describeMessage(src)   // Các tên tham số và nhánh số nhiều dùng trong một chuỗi (cho bộ kiểm tra danh mục).
function createI18n({ locale = 'en', fallback = 'en', catalogs = {}, onMissing } = {})
async function loadLocales(baseUrl, { fetchImpl = globalThis.fetch, only } = {})   // Tải danh mục từ thư mục locales/ qua fetch (trình duyệt) — manifest `index.json` liệt kê các mã ngôn ngữ.
```

### packages/midi — @dawviz/parser-midi: .mid

#### `packages/midi/src/index.js`

Cổng vào của @dawviz/parser-midi: parseMidi.

```text
re-export { parseMidi, readSmf, controllerLanes, ccLaneName, CC_NAMES, CC_NOT_AUTOMATION, PITCH_BEND } from './midi.js'
```

#### `packages/midi/src/midi.js`

Standard MIDI File (format 0/1/2). REQ-PARSER-04.

```text
function readSmf(u8, warnings = [])   // Đọc thô SMF -> { format, division, tempos, sigs, tracks:[{name, notes:[{pitch,channel,startTick,endTick,veloc…
const PITCH_BEND   // ───────────── automation từ MIDI CC / pitch bend (T-66, REQ-AST-02) ─────────────
const CC_NAMES   // Tên chuẩn của các CC hay dùng (MIDI 1.0). CC khác: "CC<n>".
const CC_NOT_AUTOMATION   // CC không phải đường automation mà là lệnh cài đặt: Bank Select (0, 32), Data Entry (6, 38), Data Inc/Dec + NR…
const ccLaneName = (cc) =>
function controllerLanes(ctl, mainCh, stats = { otherChannels: 0, setup: 0 })   // Sự kiện điều khiển của một track → lane automation `{ ccN | pitchBend }` (giá trị thô: CC 0–127, pitch bend −…
async function parseMidi(buffer, options = {})
```

### packages/parser — @dawviz/parser: cổng vào (detect/probe/parse)

#### `packages/parser/src/index.js`

Cổng vào duy nhất cho ứng dụng: parseProject(fileName, buffer, options).

```text
re-export * from '@dawviz/parser-core'
re-export { parseMidi, parseAls, parseAlp, parseRpp, parseDawproject, parseBinaryWithSchema, matchSchema, BUILTIN_SCHEMAS }
re-export { inspectRpp } from '@dawviz/parser-rpp'
re-export { listExternalMidi }
re-export { externalMidiKey } from '@dawviz/parser-rpp'
re-export { alsInventory, listAlp } from '@dawviz/parser-als'
re-export { dawprojectInventory } from '@dawviz/parser-dawproject'
re-export { validateSchema, readBinary } from '@dawviz/parser-binary'
const SUPPORTED
function detectFormat(name, buffer, options = {})   // Nhận dạng theo phần mở rộng + magic bytes (REQ-UI-01). Trả { format, schema? } hoặc ném ERR_UNSUPPORTED_FORMA…
function probeProject(name, buffer, options = {})   // Dò nhanh xem file cần thêm đầu vào nào để giao diện chỉ hiện ô nạp khi thật sự cần (REQ-UI-08): - needs.exter…
async function parseProject(name, buffer, options = {})
```

### packages/render-core — @dawviz/render-core: khung hình = hàm của t

#### `packages/render-core/src/animation.ts`

Hoạt hình thuộc tính (T-22, CUSTOMIZATION §3.1 và §3.3): MỌI thuộc tính số hoặc màu của một widget có thể là giá trị tĩnh, keyframe theo thời gian,

```text
const BIND_SOURCES
const AUDIO_BAND_HZ   // Dải tần của \`audio.bass|mid|high\` (Hz) và dải cao độ của \`note.hit.low|mid|high\` (MIDI, gồm hai đầu).
const NOTE_HIT_PITCH
type BindSource   // Nguồn cố định hoặc một lane automation bất kỳ theo id: `track.automation.<id>` (T-66, REQ-AST-02), giá trị 0.…
const LANE_BIND_PREFIX
const bindLaneId = (src: string) =>   // Id lane của nguồn `track.automation.<id>`; nguồn khác → null.
const laneBindSource = (id: string) =>
const isBindSource = (s: unknown) =>
interface Binding   // Giá trị = `to[0]` khi nguồn ở `from[0]`, `to[1]` khi ở `from[1]`, nội suy (kẹp ngoài biên) qua `ease`. `to` l…
type KeyAnimation
interface ExprAnimation   // Biểu thức (T-29, AD-13): `{ expr: "0.5 + note.velocity / 127" }`, ngôn ngữ của
type Animation   // `stagger` chỉ có ở hoạt hình của khoá `el:` (D-66): mỗi phần tử lấy mẫu lệch thời gian theo thứ tự trong bộ c…
const isBinding = (a: Animation) =>
const isExpr = (a: Animation) =>
const isKeyAnim = (a: Animation | null | undefined) =>   // Hoạt hình bằng keyframe (không phải binding hay biểu thức).
const EXPR_VARS   // Biến đọc được trong biểu thức (danh sách trắng, EXPRESSIONS §3.2): bản chụp số của dữ liệu nhạc tại t, không …
const LAYER_PROPS   // `layer.<lớp>.<thuộc tính>` (T-29): giá trị hiện tại (đã animate) của widget khác, chỉ đọc. `<lớp>` = id hoặc …
type LayerProp
function parseLayerVar(name: string):    // Tách `layer.<lớp>.<thuộc tính>`; tên khác → null.
const exprVarType = (name: string) =>   // Kiểu của một tên biến trong biểu thức: danh sách trắng EXPR_VARS, rồi họ tên động `layer.*` (số). Tên lạ → un…
const SINCE_END_NONE   // Giá trị `note.sinceEnd` khi chưa có nốt nào tắt trước t (số lớn hữu hạn: "đã lâu lắm", để `1 - note.sinceEnd …
function compileExpr(src: string, kind: AnimKind): Compiled   // Biên dịch biểu thức cho một đường dẫn kiểu `kind` (lựa chọn/chữ không nhận biểu thức). Ném ExprError khi sai.
interface ExprIssue   // Nơi báo biểu thức lỗi lúc chạy (vượt ngân sách, NaN/∞): Render Core không ném, chỉ báo và dùng giá trị dự phò…
const MAX_ANIMATIONS
const MAX_SCALE   // Giới hạn của `scale` (%): 0 (biến mất) tới 2000.
type AnimKind   // Kiểu giá trị của một đường dẫn animate được. `bool`/`choice` animate theo bậc (track `kind: 'discrete'`).
const MAX_CHOICE_LEN   // Độ dài tối đa của một giá trị lựa chọn/chữ trong keyframe.
const PIANO_PATHS
const NOTATION_PATHS   // Đường dẫn animate được của Bản nhạc: chỉ thuộc tính hình vẽ (màu, quầng sáng, độ đục, phóng to, vạch phát). T…
function animatablePaths(type: WidgetType): Map<string, AnimKind>   // Các đường dẫn animate được của một loại widget và kiểu giá trị của chúng (bản đệm: đừng sửa Map trả về).
function animKindOf(type: WidgetType, path: string): AnimKind | undefined   // Kiểu giá trị của một đường dẫn animate được của loại widget, gồm cả khoá phần tử `el:` (D-66) hợp với loại wi…
const isDiscreteKind = (k: AnimKind) =>   // Track của kiểu này nội suy được không (số, màu) hay theo bậc (bật/tắt, lựa chọn).
function sanitizeAnimate(S: Sanitizer, v: unknown, path: string, type: WidgetType): Record<string, Animation> | undefined   // Đọc `animate` của một widget. Mục sai bị bỏ kèm cảnh báo; không còn mục nào → undefined.
interface BindCtx   // ───────────── tính giá trị mỗi khung ─────────────
function bindSourceValue(src: BindSource, c: BindCtx): number   // Giá trị thô của một nguồn dữ liệu nhạc tại t (thang riêng của từng nguồn; ánh xạ sang thuộc tính bằng `from`/…
function noteSinceEnd(tracks: TrackIndex[], t: number): number   // Giây kể từ khi nốt gần nhất (trong các track đang hiện của widget) tắt, tại t; chưa nốt nào tắt → SINCE_END_N…
interface ElIndex   // Phần tử đang tính của khoá `el:` (D-66): chỉ số và tổng số phần tử loại đó (biến `index`, `count`). Vắng = cả…
function animatedValue(w: WidgetSpec, path: string, c: BindCtx): KeyValue | undefined   // Giá trị THÔ (chưa kẹp theo bộ kiểm của widget) của hoạt hình ở `path` tại `c.t`; không có hoạt hình hoặc đườn…
function elementValue(w: WidgetSpec, path: string, a: Animation, c: BindCtx, el: ElIndex, delay: number): KeyValue | undefined   // Giá trị THÔ của hoạt hình khoá `el:` (D-66) cho một phần tử tại `c.t − delay` (lệch thời gian của phần tử đó)…
function resolveAnimated(w: WidgetSpec, c: BindCtx, canvas: SceneDocument['canvas']):    // Widget của khung hình này: bản sao với thuộc tính/bố cục đã animate (qua bộ kiểm của loại widget) và hệ số độ…
```

#### `packages/render-core/src/audioFeatures.ts`

Phân tích âm thanh cho widget phổ (T-53, REQ-WIDGET-07). Hàm thuần, không DOM, không Web Audio: nhận PCM mono, trả bảng đặc trưng

```text
const FFT_SIZE
const DB_FLOOR
interface AudioFeatures
const LUFS_NONE   // Giá trị "không có" của bảng LUFS (im lặng dưới −70 LUFS, hoặc integrated chưa có khối nào qua cổng).
const lufsFromI16 = (v: number) =>   // Số Int16 (0,1 LU) → LUFS; `null` khi `LUFS_NONE`.
const SCOPE_RATE   // Tốc độ mẫu (Hz) xấp xỉ của bảng dạng sóng thu nhỏ.
interface AnalysisOptions
const DEFAULT_ANALYSIS
const dbToU8 = (db: number) =>   // dBFS → 0..255 (kẹp).
const u8ToDb = (v: number) =>
function fft(re: Float64Array, im: Float64Array): void   // FFT cơ số 2 tại chỗ (re, im cùng độ dài, luỹ thừa của 2).
function kWeightingCoefficients(fs: number): [number[], number[]]   // Hệ số hai biquad K-weighting của BS.1770 theo tốc độ mẫu (tầng 1: kệ cao ≈ +4 dB; tầng 2: lọc thông cao RLB).…
const lufsOfPower = (p: number) =>   // Bình phương trung bình → LUFS (BS.1770: −0,691 + 10·log10 của tổng công suất các kênh, trọng số trái/phải 1).
interface SpectralAccumulator
function createSpectralAccumulator(sampleRate: number, opt: AnalysisOptions = {}): SpectralAccumulator   // Bộ cộng dồn theo khối: kết quả KHÔNG phụ thuộc cách chia khối (khung `i` luôn dùng mẫu [i·hop − N/2, i·hop + …
const analyzeMono = (mono: Float32Array, sampleRate: number, opt?: AnalysisOptions) =>   // Chạy một lần trên cả bài (test, so sánh bit).
const analyzeStereo = (left: Float32Array, right: Float32Array, sampleRate: number, opt?: AnalysisOptions) =>   // Như `analyzeMono` nhưng cho PCM stereo (trái/phải riêng): cùng bảng phổ như trộn mono rồi phân tích, thêm `sc…
const frameAt = (f: AudioFeatures, sec: number) =>   // Chỉ số khung ứng với thời điểm `sec` của TỆP ÂM THANH (kẹp trong bảng); −1 khi `sec` < 0 hoặc bảng rỗng.
```

#### `packages/render-core/src/background.ts`

Ảnh nền của khung (T-21, REQ-GRAPHICS-xx): hàm thuần tính cách đặt ảnh vào khung và phần tô tối. Ảnh thật là TÀI NGUYÊN CỦA PHIÊN

```text
type BackgroundFit   // Ảnh nền của khung (T-21, REQ-GRAPHICS-xx): hàm thuần tính cách đặt ảnh vào khung và phần tô tối. Ảnh thật là …
interface BackgroundImageSpec
const DEFAULT_BACKGROUND
interface BackgroundImage   // Ảnh đã giải mã: `image` là ImageBitmap/CanvasImageSource (Render Core không biết kiểu, chỉ chuyển cho `drawIm…
interface ImagePlacement
function placeImage(fit: BackgroundFit, iw: number, ih: number, W: number, H: number): ImagePlacement   // Cách vẽ ảnh `iw × ih` vào khung `W × H`: COVER phủ kín khung và cắt phần thừa ở giữa; CONTAIN nằm gọn trong k…
```

#### `packages/render-core/src/blend.ts`

Chế độ hoà trộn lớp (VISUAL-LAYERS §1.3): tên như Photoshop/After Effects, vẽ bằng globalCompositeOperation của Canvas 2D.

```text
const BLEND_MODES   // `add` = Linear Dodge (cộng sáng, `lighter`).
type BlendMode
const compositeOf = (b: BlendMode | undefined) =>   // Tên `globalCompositeOperation` cho một chế độ hoà trộn; vắng hoặc `normal` = `source-over`.
```

#### `packages/render-core/src/brightness.ts`

Độ sáng track theo automation (SRS REQ-GRAPHICS-06, BRD D-33). Hàm thuần của (track, t, cấu hình): tất định giữa Preview và Export.

```text
type BrightnessSource
interface BrightnessConfig
const DEFAULT_BRIGHTNESS
const BRIGHTNESS_DB_RANGE   // Giới hạn ngưỡng dB cho ô nhập và cho sanitize (khớp REQ-GRAPHICS-06). Khoảng cách tối thiểu giữa sàn và trần:…
function sanitizeBrightness(cfg: BrightnessConfig, edited?: keyof BrightnessConfig): BrightnessConfig   // Đưa cấu hình độ sáng về hợp lệ: dB trong [-120, 24], sàn < trần ít nhất 1 dB, độ sáng trong [0, 1], min ≤ max…
function sourceUnit(track: ProjectTrack, tempoMap: TempoPoint[], t: number, cfg: BrightnessConfig): number | undefined   // Giá trị nguồn chuẩn hoá 0..1 tại giây `t`; undefined nếu track không có dữ liệu cho nguồn đó.
function trackBrightness(track: ProjectTrack, tempoMap: TempoPoint[], t: number, cfg: BrightnessConfig = DEFAULT_BRIGHTNESS): number   // Độ sáng B(t) trong [minBrightness, maxBrightness]; track không có dữ liệu nguồn → 1 (hình ảnh không đổi).
```

#### `packages/render-core/src/camera.ts`

Camera 2D của cả cảnh (T-34c, ANIMATION-CATALOG §15): một phép biến đổi quanh tâm khung áp lên nền và mọi widget:

```text
interface CameraPose   // Tư thế camera. `x`, `y`: phần của bề rộng/chiều cao khung mà tầm nhìn dời đi (dương = nhìn sang phải/xuống, n…
interface CameraDrift   // Trôi (Ken Burns): camera đi từ tư thế đầu sang `to` trong `sec` giây kể từ đầu bài (0 = hết cả bài), theo `ea…
interface CameraShake   // Rung: biên độ `amount` 0..1, một cú giật tắt dần mỗi `every` phách/giây.
interface CameraSpec
const CAMERA_LIMITS
const NEUTRAL_CAMERA_POSE
const DEFAULT_CAMERA
const DEFAULT_CAMERA_DRIFT
const DEFAULT_CAMERA_SHAKE
const isNeutralCamera = (c: CameraSpec | undefined) =>
function cameraAt(cam: CameraSpec | undefined, t: number, duration: number, tempoMap: readonly TempoPoint[]): CameraPose | null   // Tư thế thật của camera tại t (đã cộng trôi và rung). `null` khi trung tính (không cần đổi gì khi vẽ).
function cameraMatrix(p: CameraPose, W: number, H: number, scale: number): [number, number, number, number, number, number]   // Ma trận 2D [a, b, c, d, e, f] từ toạ độ thiết kế (pt) sang điểm ảnh đích: `scale · T(tâm) · R · S(zoom) · T(−…
```

#### `packages/render-core/src/clone.ts`

Nhân bản cả lớp và vệt (D-81 phần B, T-164, lược đồ 0.17.0): Grid/Radial/Linear clone, Instancing có stagger, Echo/Ghost trail.

```text
const CLONE_MODES
type CloneMode
const STAGGER_ORDERS
type StaggerOrder
interface CloneStagger   // Lệch thời gian giữa các bản: bản ở vị trí p (theo `order`) trễ p × `sec` giây.
interface WidgetClone   // Nhân bản cả lớp (0.17.0). Bản 0 nằm đúng chỗ lớp gốc (RADIAL: trên vòng ở góc `startAngle`). GRID: `cols` × `…
interface WidgetEcho   // Vệt (0.17.0): `count` bản ở t − j·`interval` (j = 1…count), độ đục `decay`^j; `front` = vẽ trên lớp (mặc định…
const MAX_CLONES
const MAX_EXTRA_RENDERS   // Trần số lần dựng thêm mỗi khung (mọi lớp cộng lại; lớp precomp tính theo số lớp con).
const CLONE_LIMITS
const ECHO_LIMITS
const DEFAULT_CLONE
const DEFAULT_ECHO
const CLONE_ANIM_PATHS   // Đường dẫn số animate được (`animate['clone.gapX']`…) và miền kẹp. Số bản và lựa chọn không animate.
function cloneBaseValue(w: { clone?: WidgetClone; echo?: WidgetEcho }, path: string): number   // Giá trị tĩnh của một đường dẫn `clone.*`/`echo.*` (lớp chưa có thì theo mặc định).
function withCloneValue<T extends { clone?: WidgetClone; echo?: WidgetEcho }>(w: T, path: string, v: number): T   // Ghép giá trị animate vào `clone`/`echo` (kẹp theo giới hạn). Lớp không có trường tương ứng: giữ nguyên (anima…
function cloneCount(c: WidgetClone): number   // Số bản (kể cả bản 0) của nhân bản: GRID = cols × rows, còn lại `count`; tối đa MAX_CLONES.
function staggerRanks(order: StaggerOrder, n: number, seed: number): number[]   // Vị trí lệch (0 = đi trước) của từng bản k trong n bản theo thứ tự stagger. CENTER: từ giữa ra hai đầu; RANDOM…
interface CloneInstance   // Một lần dựng của lớp: bản sao `clone` (0…count−1), vệt `echo` (0 = chính bản đó), trễ `delay` giây, ma trận k…
function cloneInstances(clone: WidgetClone | undefined, echo: WidgetEcho | undefined, px: number, py: number, w: number, h: number): CloneInstance[]   // Danh sách lần dựng của một lớp theo THỨ TỰ VẼ: với mỗi bản sao k (tăng dần): các vệt xa → gần (nếu vẽ sau), b…
function extraRendersOf(w: { clone?: WidgetClone; echo?: WidgetEcho }): number   // Ước lượng tĩnh số lần dựng thêm của một lớp (bản sao × (1 + vệt) − 1), để cảnh báo khi đọc preset.
function sanitizeClone(S0: Sanitizer, v: unknown, path: string): WidgetClone | undefined   // Đọc `clone` của preset: đủ mọi trường (thiếu = mặc định, sai = mặc định kèm cảnh báo, ngoài miền = kẹp). Khôn…
function sanitizeEcho(S0: Sanitizer, v: unknown, path: string): WidgetEcho | undefined   // Đọc `echo` của preset (như sanitizeClone).
```

#### `packages/render-core/src/color.ts`

Mã màu HEX dùng chung của Render Core (T-49, REQ-UI-11). Màu lưu `#rrggbb` hoặc `#rrggbbaa` (alpha); canvas nhận thẳng cả hai dạng,

```text
const HEX_COLOR   // `#rrggbb` hoặc `#rrggbbaa` (không phân biệt hoa thường).
const HEX_OPAQUE   // Chỉ `#rrggbb` (màu không alpha, vd. nền khung hình).
const isHexColor = (c: unknown) =>
function parseHexRgba(c: string): [number, number, number, number] | null   // `#rrggbb` / `#rrggbbaa` (có hoặc không `#`) → [r, g, b, a] với r, g, b 0..255, a 0..1. Sai định dạng → null.
const hexAlpha = (c: string) =>   // Alpha của mã màu (0..1); mã không có alpha hoặc sai định dạng → 1.
const alphaSuffix = (a: number) =>   // Đuôi alpha của mã (`''` khi đục hẳn) để giữ alpha khi tính lại phần RGB.
function rgbaOf(c: string, mul = 1): string   // Chuỗi `rgba(…)` cho canvas, alpha = alpha của mã × `mul` (kẹp 0..1). Mã sai → trắng.
function mixHexRgb(a: string, b: string, k: number): string   // Trộn tuyến tính trong sRGB (kể cả alpha) giữa hai mã; kết quả có alpha chỉ khi một trong hai có alpha.
```

#### `packages/render-core/src/comp.ts`

Precomp (D-69, T-112): một scene có thể chứa các "comp" (bố cục con, như precomposition của After Effects). Comp nằm trong sổ `scene.comps`

```text
const MAX_COMP_DEPTH
const MAX_COMPS
const MAX_FLAT_WIDGETS   // Tổng số widget sau khi trải phẳng (mỗi lần đặt một comp tính lại các widget của nó).
const MAX_COMP_ID
const MAX_COMP_NAME
const COMP_SEP   // Dấu nối id lớp COMP với id con khi trải phẳng. Id widget không được chứa ký tự này.
interface CompProps   // Thuộc tính của lớp COMP: `comp` = khoá trong `scene.comps`; `start` = giây (theo comp cha) mà giây 0 của comp…
interface CompSpec   // Một comp: tên hiển thị và danh sách widget (cùng dạng `scene.widgets`).
const isCompLayer = (w: Pick<WidgetSpec, 'type'>) =>
const compOf = (w: WidgetSpec) =>
const rootIdOf = (flatId: string) =>   // Id lớp gốc (cấp scene) của một id đã trải phẳng.
interface TimeMap   // Phép đổi thời gian tuyến tính: giây ngoài = `a` × giây trong + `b` (precomp: `b` = điểm bắt đầu, `a` = 1 / tố…
const IDENTITY_TIME
const invertTime = (m: TimeMap) =>   // Phép ngược của `m`.
const composeTime = (outer: TimeMap, inner: TimeMap) =>   // Ghép: thời gian trong `inner` → thời gian ngoài của `outer` (outer ∘ inner).
const compTimeMap = (c: CompProps) =>   // Phép đổi thời gian của nội dung lớp COMP (theo thời gian comp cha): giây 0 của comp ở `start`, chạy nhanh gấp…
function mapAnimation(a: Animation, m: TimeMap): Animation   // Đổi mốc giây của một hoạt hình theo `m` (keyframe mốc `sec`; mốc nhạc, binding, biểu thức giữ nguyên).
const shiftAnimation = (a: Animation, dt: number) =>   // Dời mốc giây của một hoạt hình thêm `dt`.
function mapWidgetTime(w: WidgetSpec, m: TimeMap): WidgetSpec   // Đổi mọi mốc thời gian dàn dựng của widget theo `m`: keyframe mốc giây, khoảng hiển thị (và thời gian hiện dần…
const shiftWidgetTime = (w: WidgetSpec, dt: number) =>   // Dời mọi mốc thời gian dàn dựng của widget thêm `dt` giây: keyframe mốc giây, khoảng hiển thị, và (lớp COMP) đ…
const withCompSpan = (w: WidgetSpec) =>   // Widget trong comp với khoảng hiển thị ngầm (`{ from: 0, to: null }`, không hiện dần/ẩn dần) khi nó không có `…
const isCompLocalSpan = (v: WidgetVisibility | undefined) =>   // Khoảng hiển thị `v` có đúng là khoảng ngầm của lớp trong comp không (để bỏ đi, giữ dữ liệu như người dùng viế…
function unmapWidgetTime(orig: WidgetSpec | undefined, edited: WidgetSpec, m: TimeMap): WidgetSpec   // Ngược của `mapWidgetTime` khi sửa trong khung nhìn của một comp (Editor hiện mốc theo thời gian toàn bài): ph…
const unshiftWidgetTime = (orig: WidgetSpec | undefined, edited: WidgetSpec, dt: number) =>   // Ngược của `shiftWidgetTime`.
type CompPath   // Đường dẫn tới một comp đang mở: danh sách id lớp COMP từ gốc vào trong. `[]` = timeline gốc.
interface CompFrame
function resolveCompPath(scene: SceneDocument, path: CompPath): CompFrame[]   // Đi theo đường dẫn: các cấp hợp lệ (dừng ở cấp đầu tiên sai: lớp không còn, không phải COMP, comp không có).
const validCompPath = (scene: SceneDocument, path: CompPath) =>   // Đường dẫn còn hợp lệ (cắt phần sai, vd. sau khi hoàn tác xoá lớp COMP).
const compPathOffset = (scene: SceneDocument, path: CompPath) =>   // Giây toàn bài của giây 0 trong comp ở cuối đường dẫn (0 ở gốc).
function compView(scene: SceneDocument, path: CompPath): SceneDocument   // Khung nhìn của comp ở cuối `path` dưới dạng một scene: `widgets` = widget của comp đó với mốc thời gian đã dờ…
function setCompView(base: SceneDocument, path: CompPath, edited: SceneDocument): SceneDocument   // Ghi khung nhìn đã sửa (`edited`, cùng dạng `compView`) vào lại scene gốc `base`: widget của comp ở cuối `path…
function newCompId(scene: SceneDocument): string   // Id comp mới không trùng: `comp-<n>`.
function cloneCompTree(scene: SceneDocument, rootId: string):    // Nhân bản ĐỘC LẬP một comp (T-122, Ctrl+D trên lớp COMP): sao chép sâu comp `rootId` và mọi comp nó chứa (lớp …
function compDepth(comps: Readonly<Record<string, CompSpec>>, id: string, seen: ReadonlySet<string> = new Set()): number   // Độ sâu lồng của comp `id` (1 = comp chỉ chứa widget thường); `Infinity` nếu có vòng lặp.
function canPlaceComp(comps: Readonly<Record<string, CompSpec>>, id: string, inside: readonly string[]): boolean   // Đặt comp `id` vào comp/scene đang ở độ sâu `atDepth` (0 = gốc) có hợp lệ không: không vòng lặp, không vượt MA…
function flatCount(scene: SceneDocument): number   // Số widget sau khi trải phẳng (để chặn vượt MAX_FLAT_WIDGETS khi thêm hoặc nhân bản lớp COMP).
function flattenScene(scene: SceneDocument): SceneDocument   // Scene phẳng để dựng khung: lớp COMP được thay bằng chính nó (làm cha, không vẽ) và ngay sau nó, theo thứ tự l…
```

#### `packages/render-core/src/curve.ts`

Đường cong (CURVE, T-143, VIZ-REFERENCE §7.1): đường cong tham số vẽ bằng PolyPrim, luôn co vừa khung widget. Nét, tô, phát sáng, cắt nét và

```text
const CURVE_EQUATIONS
type CurveEquation
const CURVE_SOURCES
const CURVE_BREATHE_SOURCES
type CurveParam
const CURVE_PARAMS   // Tham số mà mỗi phương trình dùng (ô khác ẩn ở mục Thiết lập). Ý nghĩa: xem `curveContours`.
const CURVE_CHORD_EQUATIONS
const CURVE_SAMPLES
interface CurveProps
const DEFAULT_CURVE
const curveUsesChord = (p: { source?: unknown; equation?: unknown }) =>   // Widget đang lấy hình từ hợp âm không (nguồn CHORD và phương trình hỗ trợ).
interface CurveContour
function curveContours(p: Params): CurveContour[]   // Các đường của phương trình ở toạ độ riêng của nó (chưa co khung; trục y hướng xuống). Mỗi đường đúng `samples…
function fitContours(cs: CurveContour[], W: number, H: number, round = false): CurveContour[]   // Co các đường vừa hộp W × H, giữ tỉ lệ. `round` (đang xoay): co theo bán kính để cỡ không đổi và không tràn kh…
const JUST_RATIOS   // Tỉ lệ tần số just intonation của quãng 0…11 nửa cung so với nốt trầm.
function chordFigure(pitches: readonly number[]):    // Hình của một tập nốt (cao độ MIDI tăng dần): các lớp cao độ tính từ nốt trầm, trùng lớp chỉ tính một. `petals…
const curveRenderer
```

#### `packages/render-core/src/dashboard.ts`

Widget cho bảng phân tích nhạc kiểu "dashboard" (tham chiếu REFERENCE-VIDEOS video 3, T-107; video 2 dải lớp cao độ, T-109):

```text
interface PanelStat   // ───────────────────────────── thuộc tính ─────────────────────────────
interface PanelProps
interface DegreeProps
type DegreeLabelAlign
const DEGREE_LABEL_ALIGNS
type ChordResolution
const CHORD_RESOLUTIONS
const DEFAULT_PANEL
const DEFAULT_DEGREE
const DASHBOARD_TYPES
const DASHBOARD_TEXT_FIELDS
const MAX_PANEL_STATS
const panelRenderer   // ───────────────────────────── Khung ô ─────────────────────────────
function quantizeChords(segs: readonly ChordSeg[], grid: Parameters<typeof barStartSec>[0], dur: number, res: ChordResolution): readonly ChordSeg[]
function degreeLabelPos(align: DegreeLabelAlign, sticky: boolean, x0: number, x1: number, tw: number):    // Vị trí chữ của một khối [x0, x1] (toạ độ widget, mép trái vùng thấy là 0), chữ rộng `tw`. Không dính: đầu/giữ…
const degreeRenderer
function roundRectPts(x: number, y: number, w: number, h: number, r: number): number[]   // Điểm của hình chữ nhật bo góc (đa giác): dùng cho khung chỉ có viền.
const DASHBOARD_RENDERERS
```

#### `packages/render-core/src/degree.ts`

Bậc hợp âm theo giọng (tham chiếu bảng phân tích nhạc, REFERENCE-VIDEOS video 3): "Ebmaj7/G" trong giọng Eb → "Imaj7/III".

```text
const ROMAN_DEGREES   // Số La Mã của 12 bậc nửa cung so với nốt chủ (bậc biến âm ghi kiểu thường gặp: ♭II, ♭III, ♯IV, ♭VI, ♭VII).
type RomanStyle   // Cách viết bậc: SUFFIX = La Mã hoa + hậu tố chất lượng ("VIm7"); CASE = thứ/giảm viết thường, bỏ "m" ("vi7", "…
const ROMAN_STYLES
type HarmonicFunction   // Chức năng hoà âm theo bậc gốc: T (chủ), SD (hạ át), D (át). Bậc biến âm xếp theo cách dùng phổ biến trong nhạ…
function pitchClassOf(name: string): number | null   // Lớp cao độ của tên nốt ("C", "F#", "Bb", "C♯", "D♭"); null nếu không đọc được.
interface ParsedChord
function parseChordName(name: string): ParsedChord | null   // Tách tên hợp âm kiểu tonal: "C#m7b5/G" → gốc 1, chất lượng "m7b5", bass 7. Null nếu không đọc được gốc.
const romanOf = (pc: number, tonic: number) =>   // Bậc La Mã của một lớp cao độ so với nốt chủ.
function chordDegree(name: string, tonic: number, style: RomanStyle = 'SUFFIX'): string   // Tên bậc của hợp âm theo giọng. SUFFIX (mặc định, như bảng phân tích tham chiếu): "Imaj7", "VIm7", "Vsus4", "I…
const romanAscii = (s: string) =>   // Bậc viết bằng ASCII (b, #) khi cách ghi tên nốt chọn ASCII (P-12).
function chordFunction(name: string, tonic: number): HarmonicFunction | null   // Chức năng hoà âm của hợp âm (theo bậc gốc); null nếu không đọc được tên.
```

#### `packages/render-core/src/draw.ts`

Lớp vẽ duy nhất lên Canvas 2D / OffscreenCanvas. Preview và Export đều gọi hàm này (WYSIWYG, D-06).

```text
interface Ctx2D
function drawPianoRoll(ctx: Ctx2D, rects: NoteRect[], size: { width: number; height: number; background: string; playheadX: number }): void
function drawKeyboard(ctx: Ctx2D, keys: KeyRect[], o: { width: number; height: number; whiteColor: string; separator?: string }): void   // Vẽ bàn phím lên vùng bên trái (gọi SAU drawPianoRoll nên che phần nốt đã trôi qua).
```

#### `packages/render-core/src/effects.ts`

Hiệu ứng lớp (T-34a, ANIMATION-CATALOG §11 và §12): bộ lọc màu/làm mờ của cả lớp, Vignette (tối góc) và Flash theo nhịp.

```text
interface EffectFlash   // Loé sáng đều theo nhịp: độ sáng tăng `amount` (0..1 → tới ×3) ở đầu mỗi vòng rồi tắt dần.
interface EffectReflect   // Phản chiếu (0.15.0, T-106): bản lật dọc của cả lớp dưới mép dưới widget, độ đục giảm tuyến tính từ `opacity` …
interface WidgetEffects
const EFFECT_LIMITS
const NEUTRAL_EFFECTS
const DEFAULT_REFLECT
const DEFAULT_FLASH
const EFFECT_NUMBER_KEYS   // Các trường số animate được (đường dẫn `effects.<tên>`).
type EffectNumberKey
const isNeutralEffects = (e: WidgetEffects | undefined) =>
interface EffectValues   // Giá trị đã tính tại t (đã cộng Flash vào độ sáng).
function effectsAt(e: WidgetEffects | undefined, t: number, tempoMap: readonly TempoPoint[]): EffectValues | null   // Hiệu ứng của lớp tại t; `null` khi trung tính.
const hasFilter = (v: EffectValues) =>   // Có phần nào cần `ctx.filter` không (Vignette không cần).
function cssFilter(v: EffectValues, k: number): string   // Chuỗi `ctx.filter`; `k` = điểm ảnh đích mỗi pt (độ mờ tính theo điểm ảnh, không theo phép biến đổi của canvas…
```

#### `packages/render-core/src/elementPath.ts`

Khoá hoạt hình theo phần tử bên trong widget (D-66, T-22 bản 1.1): `el:<loại>[<chỉ số>|<a>..<b>|*].<thuộc tính>`, ví dụ `el:bar[3].color`,

```text
const EL_KINDS
type ElProp   // Thuộc tính vẽ animate được của phần tử: màu, độ đục (nhân thêm, 0..1), dời (pt), tỉ lệ (%, quanh tâm hộp bao …
const EL_PROPS
const EL_KINDS_BY_TYPE   // Loại phần tử của từng loại widget (đợt 1.1). Loại widget khác không nhận khoá `el:`.
const elKindsFor = (type: WidgetType) =>
const MAX_EL_SELECT   // Tối đa 256 phần tử mỗi bộ chọn (khoảng dài hơn bị kẹp; `*` = 256 phần tử đầu); chỉ số lớn nhất ghi được.
const EL_MAX_SHIFT   // Giới hạn kẹp giá trị: dời (pt), xoay (độ). Tỉ lệ dùng MAX_SCALE như `scale` của widget.
const EL_PREFIX
interface ElSelector
const isElPath = (path: string) =>
function parseElPath(path: string): ElSelector | null   // Phân tích khoá `el:`. Sai cú pháp, loại/thuộc tính lạ, khoảng ngược (a > b) → null. Khoảng quá MAX_EL_SELECT …
function elPath(s: Pick<ElSelector, 'kind' | 'prop' | 'from' | 'to' | 'all'>): string   // Khoá chuẩn của bộ chọn (`el:bar[3].color`, `el:bar[3..8].color`, `el:bar[*].color`).
const elPropKind = (p: ElProp) =>   // Kiểu giá trị của thuộc tính phần tử.
const elNeutral = (p: ElProp) =>   // Giá trị trung tính (không đổi gì) của thuộc tính phần tử: điểm xuất phát của hoạt hình mới và giá trị dự phòn…
function elKindsIn(animate: Readonly<Record<string, unknown>> | undefined): ReadonlySet<ElKind>   // Loại phần tử có khoá `el:` hợp lệ trong `animate` của một widget (renderer chỉ gắn thẻ phần tử khi cần). Vắng…
interface ElStagger   // Lệch thời gian (stagger) của hoạt hình khoá `el:`: phần tử thứ i của bộ chọn lấy mẫu tại t − delay(i). Thứ tự…
const STAGGER_LIMITS   // Giới hạn: giây lệch giữa hai phần tử liên tiếp, seed.
```

#### `packages/render-core/src/elements.ts`

Bước áp hoạt hình phần tử (D-66, T-22 bản 1.1): sau `renderer.layout`, mỗi khoá `el:` của widget đổi các primitive mang thẻ phần tử khớp bộ chọn.

```text
const fadePrim = (p: Primitive, k: number) =>   // Nhân độ đục của primitive với hệ số `k` (0..1); phát sáng co theo để không còn quầng khi gần ẩn.
function tagOf(t: ElTag | undefined, kind: ElKind): ElTag | undefined   // Thẻ của primitive theo loại `kind`: chính nó hoặc đơn vị lớn hơn chứa nó (ký tự → từ → dòng).
function staggerDelay(st: ElStagger, j: number, n: number): number   // Độ trễ (giây) của phần tử thứ `j` (0-based trong bộ chọn `n` phần tử): lượt theo thứ tự × `sec` (cùng `stagge…
const hasElAnim = (w: Pick<WidgetSpec, 'animate'>) =>   // Widget có khoá `el:` nào không.
function applyElements(prims: Primitive[], w: WidgetSpec, c: BindCtx): Primitive[]   // Áp mọi khoá `el:` của widget lên danh sách primitive (bản sao; primitive không khớp giữ nguyên tham chiếu).
function applyProp(out: Primitive[], list: readonly number[], prop: ElProp, v: KeyValue | undefined): void   // Áp một giá trị thuộc tính lên các primitive `list` của một phần tử (sửa `out` tại chỗ bằng bản sao từng primi…
function boxOf(p: Primitive): readonly [number, number, number, number]   // Hộp bao [x0, y0, x1, y1] (pt) của một primitive; chữ thường không có bề rộng đo sẵn: dùng hộp renderer ghi và…
function tintPrim(p: Primitive, c: string): Primitive   // Đổi màu: hình chữ nhật đổi màu tô (tô trong suốt thì đổi viền) và quầng; chữ đổi màu mọi đoạn; đường đổi tô/n…
function movePrim(p: Primitive, cx: number, cy: number, dx: number, dy: number, s: number, rot: number): Primitive   // Dời (dx, dy), co giãn `s` và xoay `rot` độ (chiều kim đồng hồ) quanh (cx, cy): điểm q ↦ (cx, cy) + (dx, dy) +…
```

#### `packages/render-core/src/exprLayers.ts`

`layer.<lớp>.<thuộc tính>` trong biểu thức (T-29, EXPRESSIONS §3.2): đọc vị trí/cỡ/xoay/độ đục/tỉ lệ HIỆN TẠI (đã animate) của widget khác, chỉ đọc.

```text
function layerKey(s: string): string   // Tên lớp/id → phần `<lớp>` dùng được trong biểu thức: bỏ dấu, ký tự không phải chữ/số/_ thành "_", đầu là số t…
function layerRefs(src: string):    // Các tham chiếu `layer.*` trong một biểu thức (bỏ qua đoạn sai cú pháp).
function findLayer(widgets: readonly WidgetSpec[], fromId: string, key: string): WidgetSpec | undefined   // Widget mà `layer.<key>` trỏ tới, nhìn từ widget `fromId` (cùng comp): id trước, rồi tên lớp (không phân biệt …
function layerDeps(widgets: readonly WidgetSpec[]): Map<string, Set<string>>   // Đồ thị phụ thuộc: id widget → id các widget mà biểu thức của nó đọc qua `layer.*`.
function isCyclicRef(widgets: readonly WidgetSpec[], fromId: string, toId: string): boolean   // Tham chiếu fromId → toId có nằm trong một vòng phụ thuộc không (cùng thành phần liên thông mạnh, hoặc tự đọc …
function layerCycleIds(widgets: readonly WidgetSpec[]): Set<string>   // Id các widget có biểu thức nằm trong vòng phụ thuộc `layer.*` (để trình soạn cảnh báo).
type LayerResolve
function makeLayerLookup(widgets: readonly WidgetSpec[], resolve: LayerResolve): NonNullable<BindCtx['layer']>   // Bộ đọc `layer.*` cho BindCtx: `resolve` trả hoạt hình đã tính của một widget trong khung này (người gọi đệm, …
```

#### `packages/render-core/src/fontMetrics.generated.ts`

TỆP SINH TỰ ĐỘNG bởi scripts/gen-font-metrics.mjs — không sửa tay. Sinh lại khi đổi tệp phông (test so mã băm).

```text
const FONT_METRICS_DATA   // TỆP SINH TỰ ĐỘNG bởi scripts/gen-font-metrics.mjs — không sửa tay. Sinh lại khi đổi tệp phông (test so mã băm…
```

#### `packages/render-core/src/fonts.ts`

Danh sách phông Render Core cần và cách nạp trước khung đầu (TECHNICAL-DESIGN 5.7). Render Core không tự tải:

```text
interface FontFaceSpec
const DEFAULT_FONT
const LIGHT_WEIGHT   // Mặt Mảnh (300, tiêu đề mảnh kiểu bản in, REFERENCE-VIDEOS video 1) chỉ nạp khi scene có chữ dùng độ đậm gần 3…
const BUNDLED_FONTS
function fontFamiliesOf(scene: SceneDocument): string[]   // Họ phông mà scene dùng (widget chữ ẩn cũng tính để không giật khi bật). Thứ tự ổn định.
function usesLightWeight(scene: SceneDocument): boolean   // Scene có chữ nào dùng độ đậm gần Mảnh (< 350) không: kiểu chữ của scene hoặc ghi đè trong thuộc tính widget.
function requiredFonts(scene: SceneDocument, chars?: string): FontFaceSpec[]
function charsOfScene(scene: SceneDocument, ast: { meta?: { title?: string; artist?: string }; tracks?: ReadonlyArray<{ name?: string }> }): string   // Mọi ký tự mà scene có thể vẽ: tên bài, nghệ sĩ, tên track và mọi chuỗi trong thuộc tính widget (mẫu chữ, chữ …
const needsFonts = (scene: SceneDocument) =>   // Scene có vẽ chữ không (để biết có cần chờ phông).
class FontLoadError extends Error
type FontLoader   // Nạp một mặt phông; ném khi thất bại. Preview/Worker tự cài (FontFace + fonts.add).
async function ensureFonts(specs: readonly FontFaceSpec[], loader: FontLoader): Promise<void>   // Nạp tất cả; xong mới trả về. Một mặt lỗi thì ném FontLoadError (Export không bắt đầu, không xuất bằng phông d…
```

#### `packages/render-core/src/glow.ts`

Phát sáng động khi thanh phát chạm nốt (SRS REQ-GRAPHICS-17). Hàm thuần của (kiểu, track, nốt, t): tất định.

```text
interface GlowCtx
const isLaneId = (s: unknown) =>   // Id lane hợp lệ trong preset (khoá của `track.automation`): `volume`, `pan`, `cc1`, `pitchBend`…
function laneNorm(lane: Pick<AutomationLane, 'kind' | 'range'>, v: number, db?: { floorDb: number; ceilDb: number }): number   // Giá trị thô `v` của lane → 0..1 theo loại lane (REQ-AST-02). `volume`: dB trong [floorDb, ceilDb] (mặc định −…
function laneUnit(track: ProjectTrack, name: string, tempoMap: TempoPoint[], t: number): number | undefined   // Giá trị lane automation tại t, chuẩn hoá 0..1 theo loại lane. Không có lane → undefined.
function glowSourceValue(st: NoteStyle, c: GlowCtx): number | undefined   // Giá trị nguồn 0..1 cho nốt tại t; undefined = không có dữ liệu (khi đó coi như 1: sáng như chế độ đều nhau).
function glowAmount(st: NoteStyle, c: GlowCtx): number   // Hệ số nhân 0..1 cho `glow` của nốt tại t (đã gồm bao thời gian: đang phát / tắt dần sau nốt / luôn sáng).
function panUnit(u: number, st: Pick<NoteStyle, 'glowPanMode'>): number   // u = pan đã chuẩn hoá 0..1 (0 trái, 0,5 giữa, 1 phải). 'lr' giữ nguyên; 'spread' = độ lệch khỏi giữa |2u − 1|.
```

#### `packages/render-core/src/hud.ts`

Sáu widget chữ của T-69 (SRS REQ-WIDGET-02…06, 08): Track Info, Event Counter, Live Note Trigger, Time & Bar Counter,

```text
interface LineCfg
interface TrackInfoProps   // Mọi chữ là TextRef (T-72): kiểu dựng sẵn `styleId` + ghi đè. Thiếu `styleId` thì dùng kiểu mặc định của chỗ đ…
interface EventCounterProps
interface LiveTriggerProps
interface ClockCfg
interface TimeBarProps
interface TextBoxProps   // Ô chữ người dùng thêm (T-73, REQ-GRAPHICS-19): chữ nhiều dòng, có chỗ giữ dùng chung. `style`: kiểu của dòng;…
const MAX_LINE_STYLES   // Số dòng tối đa có kiểu riêng.
function lineStyleRef(p: Pick<TextBoxProps, 'style' | 'lineStyles'>, i: number): TextRef   // TextRef của dòng `i` trong Ô chữ (xem `TextBoxProps.lineStyles`).
type ChordMode
interface ChordProps
interface ProgressBarProps
const TEXT_FIELDS   // Chỗ có chữ trong từng widget → kiểu dựng sẵn mặc định (REQ-GRAPHICS-18). Trường `…ValueStyle`/`bassStyle` là …
const TEXT_SPAN_OF   // Ghi đè một đoạn → trường của dòng chứa nó (kiểu gốc của đoạn là kiểu thật của dòng đó).
const DEFAULT_TRACK_INFO
const DEFAULT_EVENT_COUNTER
const DEFAULT_LIVE_TRIGGER
const DEFAULT_TIME_BAR
const DEFAULT_CHORD
const DEFAULT_PROGRESS_BAR
const DEFAULT_TEXT_BOX
const TEMPLATE_KEYS   // Chỗ giữ RIÊNG của từng widget (che chỗ giữ chung cùng tên). Chỗ giữ chung (GLOBAL_KEYS) dùng được ở mọi chữ; …
interface BarGrid
interface HudData
interface ChordSeg
interface BarPos
function buildBarGrid(tempoMap: TempoPoint[], ppq = 960): BarGrid
function barPosAt(g: BarGrid, t: number): BarPos   // Vị trí nhạc tại t (giây). Bar, Beat đếm từ 1; Sub là tick lẻ trong beat. Một beat dài ppq×4/den tick.
function barStartSec(g: BarGrid, bar0: number): number   // Giây của đầu ô nhịp thứ `bar0` (đếm từ 0, ô đầu = 0). Ngược của `barPosAt`: dùng để canh trang Piano Roll the…
function barPageAt(g: BarGrid, bars: number, t: number):    // Trang gồm `bars` ô nhịp liền nhau chứa thời điểm `t`: trang 0 là ô 1…bars, trang 1 là ô bars+1… Trả [start, e…
interface GridLine   // Một vạch lưới nhịp: thời điểm (giây), số ô nhịp (đếm từ 1), phách trong ô (1 = đầu ô nhịp).
function gridLinesIn(g: BarGrid, t0: number, t1: number, beats: boolean, max = 4000): GridLine[]   // Các vạch phách (và đầu ô nhịp) nằm trong [t0, t1], theo tempo và nhịp của bài (đổi tempo/nhịp giữa bài vẫn đú…
interface ChordGroup   // Nhóm track + chế độ của một widget Chord Detection.
function buildHud(ast: UnifiedProjectAST, index: TimelineIndex, chordGroups: ChordGroup[] = []): HudData   // `chordGroups`: các nhóm track mà widget Chord Detection sẽ đọc; dò hợp âm (
function hudOf(derived: Derived, ast: UnifiedProjectAST): HudData   // HudData của derived. `layoutFrame` bảo đảm `derived.hud` có sẵn (dựng ở bước derived); thiếu thì chỉ còn số đ…
const shown = (tracks: TrackIndex[]) =>
const isDrumTrack = (name: string) =>
const chordKey = (tracks: TrackIndex[], mode: ChordMode = 'sustained') =>
const STRIKE_WINDOW_SEC   // Khung gom nốt của chế độ Strike: các nốt bắt đầu cách nốt đầu nhóm ≤ 30 ms là một lần dập (SRS REQ-WIDGET-06).
function chordTimeline(hud: HudData, tracks: TrackIndex[], mode: ChordMode = 'sustained'): ChordSeg[]   // Danh sách đoạn hợp âm (SRS REQ-WIDGET-06) của một nhóm track theo chế độ; đệm theo (derived, chế độ, nhóm tra…
function chordName(pitches: number[]): string | null
const chordSegsOf = (hud: HudData, tracks: TrackIndex[], mode: ChordMode = 'sustained') =>   // Hợp âm đang vang tại t của một tập track theo chế độ: MỘT nguồn sự thật cho mọi nơi hiện tên hợp âm (widget H…
function chordSegAt(hud: HudData, tracks: TrackIndex[], t: number, mode: ChordMode = 'sustained'): ChordSeg | null
function chordAt(segs: ChordSeg[], t: number): ChordSeg | null
interface PlaceholderSource   // Nguồn của chỗ giữ chung: dự án, dữ liệu dẫn xuất, các track của widget đang vẽ.
function globalValues(src: PlaceholderSource, t: number): Record<string, PV>   // Tập chỗ giữ chung tại `t`. Mỗi giá trị chỉ tính khi mẫu thật sự dùng tới (getter, đệm trong một lần vẽ), nên …
function withLocals(glob: Record<string, PV>, local: Record<string, PV>): Record<string, PV>   // Giá trị riêng của widget che giá trị chung cùng tên (`{total}` của Thanh tiến độ là thời lượng, không phải số…
const usesChordPlaceholder = (w: { properties: unknown }) =>   // Mẫu của mọi widget có dùng `{chord` thì nhóm track của nó cần dựng dòng thời gian hợp âm ở bước derived.
const xFor = (align: Align, width: number) =>   // ───────────────────────────── trợ giúp vẽ chữ ─────────────────────────────
function typo(set: TextStyleSet | undefined, measure: Measure, fonts?: ReadonlySet<string>)   // Bộ dựng chữ của một lần layout: kiểu của scene + hàm đo. `text` thêm primitive vào `out`, trả bước tiến dọc (…
const base = (size: number) =>
const block = (x: number, y: number, w: number, h: number, fill: string, radius = 0) =>
const pct = (v: number) =>
const trackInfoRenderer   // ───────────────────────────── widget ─────────────────────────────
const eventCounterRenderer
const liveTriggerRenderer
const timeBarRenderer
const chordRenderer
const progressBarRenderer
const textBoxRenderer   // Ô chữ (T-73): mỗi dòng của `text` là một mẫu; xuống dòng cao theo kiểu chữ, dòng trống vẫn chiếm một dòng.
function chordSpans(name: string, bassStyle?: TextRef): TextSpan[]   // Tên hợp âm → đoạn: phần bass sau "/" theo `bassStyle` (ví dụ nhạt hơn), phần gốc theo kiểu dòng.
const HUD_RENDERERS
```

#### `packages/render-core/src/image.ts`

Widget Ảnh (T-21, REQ-STORAGE-05): vẽ một tài nguyên ảnh của phiên (PNG/JPEG/WebP/GIF khung đầu, SVG đã giải mã thành ảnh) hoặc một

```text
type ImageFit
interface ImageProps
const DEFAULT_IMAGE
const IMAGE_FITS
const ASSET_REF
function spriteFrame(p: Pick<ImageProps, 'frames' | 'fps' | 'loop'>, elapsed: number): number   // Khung sprite tại t: chỉ số (0…frames−1) theo thời gian từ đầu khoảng hiển thị.
function fitRect(fit: ImageFit, sw: number, sh: number, W: number, H: number):    // Đặt ô nguồn (sw × sh) vào khung W × H theo cách khớp: chứa trọn, phủ kín (cắt phần thừa ở nguồn), hay kéo giã…
function imagePrims(p: ImageProps, W: number, H: number, size: { width: number; height: number } | undefined, elapsed: number): Primitive[]
const imageRenderer
```

#### `packages/render-core/src/index.ts`

Cổng vào của @dawviz/render-core: kiểu AST, độ sáng, chỉ mục nốt, bố cục và vẽ Piano Roll.

```text
re-export * from './types.ts'
re-export * from './brightness.ts'
re-export * from './notes.ts'
re-export * from './pianoroll.ts'
re-export * from './draw.ts'
re-export * from './style.ts'
re-export * from './color.ts'
re-export * from './music.ts'
re-export * from './glow.ts'
re-export * from './scene.ts'
re-export * from './blend.ts'
re-export * from './matte.ts'
re-export * from './snap.ts'
re-export * from './render.ts'
re-export * from './prims.ts'
re-export * from './text.ts'
re-export * from './fonts.ts'
re-export * from './hud.ts'
re-export * from './thumbnail.ts'
re-export * from './widgetPreview.ts'
re-export * from './packPreview.ts'
re-export * from './typography.ts'
re-export * from './placeholders.ts'
re-export * from './visibility.ts'
re-export * from './audioFeatures.ts'
re-export * from './spectrum.ts'
re-export * from './noteEnvelope.ts'
re-export * from './vectorscope.ts'
re-export * from './keyHall.ts'
re-export * from './curve.ts'
re-export * from './musicAnalysis.ts'
re-export * from './background.ts'
re-export * from './particles.ts'
re-export * from './motion.ts'
re-export * from './keyframes.ts'
re-export * from './noteTransition.ts'
re-export * from './noteTransitionCustom.ts'
re-export * from './widgetMotion.ts'
re-export * from './camera.ts'
re-export * from './effects.ts'
re-export * from './clone.ts'
re-export * from './animation.ts'
re-export * from './elementPath.ts'
re-export * from './elements.ts'
re-export * from './exprLayers.ts'
re-export * from './parenting.ts'
re-export * from './textAnimator.ts'
re-export * from './image.ts'
re-export * from './shape.ts'
re-export * from './naming.ts'
re-export * from './insight.ts'
re-export * from './degree.ts'
re-export * from './dashboard.ts'
re-export * from './noteGrid.ts'
re-export * from './stems.ts'
re-export * from './keyDetect.ts'
re-export * from './loudness.ts'
re-export * from './notation/types.ts'
re-export * from './notation/quantize.ts'
re-export * from './notation/spelling.ts'
re-export * from './notation/widget.ts'
re-export { roughPathData, roughGlyph, hashSigned } from './notation/draw.ts'
re-export * from './rough.ts'
re-export { ExprError, FRAME_BUDGET, LIMITS as EXPR_LIMITS, BUILTIN_NAMES as EXPR_FUNCTIONS, type ExprErrorCode, type Budget } from '@dawviz/expr'
re-export { lex as exprLex, SIGNATURES as EXPR_SIGNATURES, CONST_NAMES as EXPR_CONSTS, type LexSpan as ExprLexSpan, type LexKind as ExprLexKind } from '@dawviz/expr'
re-export * from './comp.ts'
```

#### `packages/render-core/src/insight.ts`

Các widget phân tích (P-02…P-13, SRS 3.4b, AT-23): Tempo & nhịp, Bar & Beat, Giọng, Velocity, Mật độ, Vòng cao độ, Tổng quan bản phối,

```text
interface TempoInfoProps   // ───────────────────────────── thuộc tính ─────────────────────────────
interface BarBeatProps
interface KeyScaleProps
interface VelocityProps
interface PitchWheelProps
interface DrumPadProps
interface SectionProps
interface LyricsProps
interface AutomationProps   // `lane`: id lane của track (`volume`, `pan`, `cc1`, `cc11`, `pitchBend`… — T-66); widget vẽ các track có lane …
const DEFAULT_TEMPO_INFO
const DEFAULT_BAR_BEAT
const DEFAULT_KEY_SCALE
const DEFAULT_VELOCITY
const DEFAULT_PITCH_WHEEL
const DEFAULT_DRUM_PAD
const DEFAULT_SECTION
const DEFAULT_LYRICS
const DEFAULT_AUTOMATION
const INSIGHT_TEMPLATE_KEYS   // Chỗ giữ riêng của từng widget phân tích (ngoài chỗ giữ chung).
const INSIGHT_TYPES
const tempoInfoRenderer   // ───────────────────────────── P-02 Tempo & nhịp ─────────────────────────────
const barBeatRenderer   // ───────────────────────────── P-03 Bar & Beat ─────────────────────────────
re-export { keyFromHistogram, keyAt, tonicAt } from './keyDetect.ts'
const keyScaleRenderer
const velocityRenderer   // ───────────────────────────── P-05 Velocity ─────────────────────────────
const pitchWheelRenderer   // ───────────────────────────── P-07 Vòng cao độ / vòng quãng năm ─────────────────────────────
const GM_DRUMS   // Tên ngắn của trống GM (nốt 35–81, kênh 10).
const drumPadRenderer
interface Cue   // ───────────────────────────── P-10 Tên đoạn (marker) ─────────────────────────────
function sectionsOf(derived: Derived, markers: readonly { timeSeconds: number; name: string }[] | undefined): Cue[]   // Đoạn của bài: marker của dự án; không có thì dùng phase của scene (REQ-GRAPHICS-14). Sắp theo thời gian.
const sectionRenderer
function lyricLines(lyrics: readonly { timeSeconds: number; text: string }[], gapSec: number, maxChars: number): LyricLine[]   // Gom âm tiết (MIDI Lyric/Text) thành dòng: ngắt khi gặp `/` hoặc `\` (kiểu .kar), khi nghỉ quá `gapSec` hoặc d…
const lyricsRenderer
function laneValueText(lane: Pick<AutomationLane, 'kind' | 'range'>, v: number): string   // Chữ giá trị hiện tại của lane theo loại: dB (âm lượng), L/C/R (pan), số thô 0–127 (CC), ±1 (pitch bend), % th…
const automationRenderer
const INSIGHT_RENDERERS
```

#### `packages/render-core/src/keyDetect.ts`

Nhận diện giọng (P-04, Krumhansl–Schmuckler) và nốt chủ dùng để đọc bậc. Tách khỏi insight.ts để chỗ giữ dùng chung (hud.ts)

```text
function keyFromHistogram(h: readonly number[]):    // Giọng tốt nhất của một biểu đồ 12 lớp cao độ (trọng số = độ dài nốt trong cửa sổ). `confidence` = hệ số tương…
function keyAt(tracks: readonly TrackIndex[], t: number, windowSec: number)   // Giọng đang chạy tại t: biểu đồ lớp cao độ của các nốt chạm cửa sổ [t − windowSec, t].
const DEGREE_KEY_WINDOW_SEC   // Cửa sổ dò giọng mặc định (giây) khi đọc bậc: chỗ giữ {degree}/{next_degree}; widget Vòng cao độ, Bậc hợp âm c…
const CHORD_KEY_LAG_SEC   // Độ trễ (giây) sau lúc hợp âm vào mà giọng được dò tới: giọng đọc bậc cố định trong suốt một đoạn hợp âm.
function chordTonic(derived: Derived, tracks: readonly TrackIndex[], seg: { start: number; end: number }, windowSec: number): number | null   // Nốt chủ để đọc bậc của MỘT đoạn hợp âm: giọng tính tới ngay sau lúc hợp âm vào (không theo t), nên mọi nơi đọ…
function tonicAt(derived: Derived, tracks: readonly TrackIndex[], t: number, windowSec: number): number | null   // Nốt chủ dùng để đọc bậc: scene.tonic nếu đã đặt, không thì giọng nhận diện trong cửa sổ; chưa đủ nốt thì null.
```

#### `packages/render-core/src/keyframes.ts`

Bộ máy keyframe (T-32, CUSTOMIZATION §3.1): một thuộc tính số, góc hoặc màu là một Track gồm các keyframe, mốc theo giây, beat, bar.beat hoặc tick.

```text
type KeyTime
type InterpMode
type KeyValue   // Giá trị keyframe: số, màu `#rrggbb`, hoặc (kiểu `discrete`) chuỗi lựa chọn / bật-tắt.
interface Key
type LoopMode
type ValueKind   // `discrete`: bật/tắt, lựa chọn, kiểu chữ… không nội suy được: luôn giữ giá trị keyframe trước rồi đổi đúng tại…
interface TrackSpec
interface TimeCtx
function barBeatToTick(g: BarGrid, bar: number, beat = 1): number   // Tick của `bar.beat` (cả hai đếm từ 1) theo lưới ô nhịp: đúng cả khi đổi dấu nhịp giữa bài.
function keyTimeSec(at: KeyTime, ctx: TimeCtx): number   // Giây của một mốc. Mốc không hợp lệ → NaN (biên dịch sẽ bỏ keyframe đó và cảnh báo).
function hexToLab(hex: string): Lab | null   // `#rgb`, `#rrggbb`, `#rrggbbaa` → OKLab (+ alpha). Sai định dạng → null.
function labToHex(c: Lab): string
function mixColor(a: string, b: string, k: number): string   // Nội suy màu trong OKLab (màu không bị xỉn ở giữa). Màu sai định dạng giữ `a`.
const mixAngle = (a: number, b: number, k: number) =>   // Nội suy góc (độ) theo đường ngắn nhất, kết quả trong (−180, 180] cộng với góc đầu (không bó lại: giữ liên tục…
interface CompiledTrack   // ───────────── biên dịch và lấy mẫu ─────────────
function compileTrack(spec: TrackSpec, ctx: TimeCtx): CompiledTrack
function sampleTrack(ct: CompiledTrack, t: number, loopBefore = false): KeyValue   // Giá trị tại t. Track rỗng → 0 (hoặc `#000000` với màu). `loopBefore`: khi lặp, ngoại suy cả TRƯỚC keyframe đầ…
function trackSpeed(ct: CompiledTrack, t: number, dt = 1 / 240): number   // Tốc độ thay đổi (đơn vị/giây) tại t, sai phân trung tâm: dữ liệu cho đồ thị tốc độ (speed graph) của Graph Ed…
```

#### `packages/render-core/src/keyHall.ts`

Hành lang phím (KEY_HALL, T-142, VIZ-REFERENCE §7.1): mỗi phím đàn một cột, độ cao = velocity × đường bao của nốt (noteEnvelope.ts),

```text
type KeyHallColorMode
const KEY_HALL_COLOR_MODES
interface KeyHallProps
const DEFAULT_KEY_HALL
function keyHallPitchRange(p: Pick<KeyHallProps, 'pitchRangeMode' | 'pitchMin' | 'pitchMax'>, tracks: readonly TrackIndex[]): [number, number]   // Dải phím đang hiện (đóng hai đầu): như Piano Roll (render.ts pianoRollPitchRange).
interface KeyHallColumn
function keyHallColumns(p: KeyHallProps, tracks: readonly TrackIndex[], t: number): KeyHallColumn[]   // Mức (0..1) và màu của từng phím tại `t`; nhiều nốt cùng phím thì nốt mạnh nhất thắng (bằng nhau: nốt gặp trướ…
function keyHallPrims(p: KeyHallProps, W: number, H: number, tracks: readonly TrackIndex[], t: number): Primitive[]   // Bản xa vẽ trước. Điểm tụ nằm trong khung thì mọi bản (tổ hợp lồi của điểm trong khung với điểm tụ) cũng nằm t…
const keyHallRenderer
```

#### `packages/render-core/src/loudness.ts`

Số đo âm thanh dạng chữ cho chỗ giữ dùng chung (tham chiếu bảng phân tích nhạc, T-108 phần làm được với một tệp mix):

```text
interface LevelReading
function levelsAt(audio: DerivedAudio | undefined, t: number, shortSec = 0.4): LevelReading | null   // Mức tại t (dBFS, −∞ khi im lặng): `short` = trung bình công suất 400 ms gần nhất, `average` = từ đầu tới t, `…
interface LufsReading
function lufsAt(audio: DerivedAudio | undefined, t: number): LufsReading | null   // Độ ồn LUFS THẬT tại t (T-108; K-weighting + cổng R128, tính sẵn trong bảng đặc trưng nên mỗi khung chỉ đọc 3 …
const LOW_HZ   // Biên dải (Hz) cho trầm / trung / cao.
function bandShareAt(audio: DerivedAudio | undefined, t: number, shortSec = 0.4):    // Tỉ lệ công suất (0–1) của dải trầm (< 250 Hz), trung, cao (> 4 kHz) trong 400 ms gần nhất; tổng = 1. Im lặng …
const dbText = (db: number) =>   // Chữ dB một chữ số thập phân; −∞ khi im lặng.
```

#### `packages/render-core/src/matte.ts`

Mặt nạ lớp kiểu track matte (D-75, T-136, WIDGET-REVAMP §4.4). Một lớp chọn một lớp khác **cùng cấp** (cùng danh sách widget: gốc hoặc cùng comp)

```text
const MATTE_MODES
type MatteMode
interface WidgetMatte   // `layer` = id lớp làm mặt nạ (cùng cấp). ALPHA: hiện chỗ mặt nạ có hình; LUMA: theo độ sáng của mặt nạ; `_INV`…
const MAX_MATTE_FEATHER   // Độ mềm viền tối đa (pt).
const MAX_MATTES   // Số lớp có mặt nạ được vẽ mỗi khung (theo thứ tự vẽ); lớp thứ 9 trở đi vẽ như không có mặt nạ.
const isInverted = (m: MatteMode) =>
const isLuma = (m: MatteMode) =>
type MatteProblem
function resolveMattes(widgets: readonly WidgetSpec[]):    // Kiểm mặt nạ trong một danh sách widget cùng cấp. `problems`: lớp có mặt nạ không dùng được (lớp mặt nạ không …
function matteCandidates(widgets: readonly WidgetSpec[], id: string): string[]   // Các lớp có thể làm mặt nạ cho `id`: cùng danh sách, không phải chính nó, không phải precomp, không tự có mặt …
function lumaToAlpha(data: { length: number; [i: number]: number }): void   // Đổi kênh alpha của ảnh RGBA (không nhân sẵn, như getImageData) thành độ sáng × alpha (Rec. 709), tại chỗ. Vùn…
```

#### `packages/render-core/src/motion.ts`

Easing và nội suy tất định (T-15/T-17, AD-09, CUSTOMIZATION §4). Mọi easing là hàm thuần `f: [0,1] → ℝ` với f(0) = 0 và f(1) = 1

```text
type EaseFn   // Easing và nội suy tất định (T-15/T-17, AD-09, CUSTOMIZATION §4). Mọi easing là hàm thuần `f: [0,1] → ℝ` với f…
const EASINGS   // 30 hàm Penner + `linear` + hai hàm elastic của osu!. Tên theo easings.net.
const EASING_NAMES
const hold = (x) =>   // `hold`: giữ giá trị đầu cho đến hết đoạn rồi nhảy (đoạn bậc thang).
function steps(n: number, at: 'start' | 'end' = 'end'): EaseFn   // `steps(n, 'end')`: n bậc, nhảy ở cuối mỗi bậc; `'start'`: nhảy ở đầu.
function cubicBezier(x1: number, y1: number, x2: number, y2: number): EaseFn   // CSS cubic-bezier. Giải x(s) = t bằng 8 vòng Newton, không hội tụ thì chia đôi đúng 40 vòng: số vòng cố định n…
interface SpringSpec
const DEFAULT_SPRING
function spring(spec: Partial<SpringSpec> = {}): EaseFn   // Lò xo dạng công thức đóng (dưới tắt, tắt tới hạn, quá tắt), co giãn thời gian để đạt 1% quanh đích rồi trừ nố…
function curve(points: readonly (readonly [number, number])[]): EaseFn   // Đường cong tự vẽ: các điểm (x, y) với x tăng dần trong [0, 1]; nội suy Hermite đơn điệu (Fritsch–Carlson) nên…
type EaseSpec   // Easing trong dữ liệu: tên, hoặc đối tượng một khoá.
function parseEase(spec: unknown):    // Đọc một easing từ dữ liệu. Sai thì trả `linear` và `ok: false` (để nơi gọi cảnh báo, không bao giờ ném).
interface InterpolateOptions
function interpolate(x: number, input: readonly number[], output: readonly number[], opt: InterpolateOptions = {}): number   // Kiểu Remotion: ánh xạ `x` từ các mốc `input` (tăng dần) sang `output`, easing áp lên từng đoạn. Mặc định kẹp …
```

#### `packages/render-core/src/music.ts`

Tiện ích âm nhạc dùng chung cho giao diện và widget (không phụ thuộc DOM).

```text
function pitchName(pitch: number, middleCOctave = 4): string   // Tên nốt của số MIDI 0–127. Quy ước mặc định C4 = 60 (Yamaha dùng C3 = 60: truyền `middleCOctave = 3`). Cách g…
```

#### `packages/render-core/src/musicAnalysis.ts`

Phân tích nhạc từ nốt (T-83): nhóm nhịp tính bằng móc kép (16 ghi), bậc của nốt bass so với nốt chủ, độ dài theo phân số nốt đen, tên cao độ.

```text
const RECENT_ONSETS
interface Onset   // Một thời điểm có nốt bắt đầu (các nốt cùng tick gộp một): nốt thấp nhất và độ dài lớn nhất (tick).
function recentOnsets(tracks: readonly TrackIndex[], t: number, count = RECENT_ONSETS + 1): Onset[]   // Tối đa `count` thời điểm có nốt bắt đầu gần nhất tại hoặc trước `t`, thứ tự thời gian tăng dần. Gộp mọi track…
const ioiSixteenths = (onsets: readonly Onset[], ppq: number) =>   // Khoảng cách giữa các thời điểm liên tiếp, đơn vị móc kép (1/16 ô nhịp 4/4 = ppq/4 tick). Rỗng nếu dưới 2 thời…
const formatUnits = (u: number) =>   // Số móc kép dạng chữ: nguyên khi khớp lưới (sai số < 0,05), còn lại một chữ số thập phân (nhạc lệch lưới).
const PITCH_CLASSES
const degreeName = (pitch: number, tonic: number) =>   // Bậc của `pitch` (MIDI) so với nốt chủ `tonic` (0 = C … 11 = B): 1, ♭2, 2, ♭3, 3, 4, ♭5, 5, ♭6, 6, ♭7, 7.
const pitchClassName = (pitch: number) =>
function quarterFraction(ticks: number, ppq: number): string   // Độ dài `ticks` theo phân số nốt đen: "1/2", "3/4", "1", "3/2", "1/3"; không biểu diễn đúng bằng mẫu số thường…
```

#### `packages/render-core/src/naming.ts`

Cách ghi tên nốt và hợp âm dùng chung cho mọi widget (P-12, REQ-I18N-08). Hàm thuần.

```text
const NAMING_SYSTEMS   // Cách ghi tên nốt và hợp âm dùng chung cho mọi widget (P-12, REQ-I18N-08). Hàm thuần. Không có `scene.noteNami…
type NamingSystem
interface NoteNaming
const DEFAULT_NAMING
function pitchClassNameFor(pc: number, n: NoteNaming): string   // Tên lớp cao độ (0 = C … 11 = B).
function noteNameFor(pitch: number, n: NoteNaming): string   // Tên nốt MIDI kèm số quãng tám, theo quy ước C4 = 60 (hoặc C3 = 60). Ngoài 0–127 → "?".
function chordNameFor(name: string, n: NoteNaming): string   // Tên hợp âm kiểu tonal ("Cmaj7", "E7/G#", "Bbm") → cùng hợp âm theo cách ghi đã chọn: đổi gốc và bass, giữ phầ…
```

#### `packages/render-core/src/notation/draw.ts`

Vẽ PathPrim (phần tử bản nhạc) lên Canvas 2D. Path2D được đệm theo phần tử/glyph (không dựng lại mỗi khung);

```text
function hashSigned(a: number, b: number, c: number, d: number): number   // Băm 32 bit → [-1, 1). Thuần số nguyên nên giống nhau ở mọi trình duyệt.
function roughPathData(d: PathData, id: number, step: number, seed: number, amp: number): PathData   // Làm rung một đường (đơn vị trang; amp 1 ≈ 1/10 khoảng dòng kẻ). Đoạn thẳng dài thành một đường cong bậc ba lư…
function roughGlyph(id: number, gi: number, step: number, seed: number, amp: number)   // Lệch nhỏ cho từng glyph (dời, xoay, co giãn) theo nét tay.
function drawPathPrim(g0: RenderCtx, p: PathPrim, devScale: number): void   // Vẽ một PathPrim. `devScale` = điểm ảnh thiết bị / pt (cho độ mờ SOFT). Trả mọi trạng thái ctx về như trước.
```

#### `packages/render-core/src/notation/quantize.ts`

Lượng tử hoá nốt thành bản nhạc (REQ-NOTATION-01, D-63). Hàm thuần, tất định, không phụ thuộc ngoài.

```text
const NOTATION_PPQ
interface QuantizeOptions
interface ScoreNoteRef
interface NoteValue   // Giá trị nốt: base 1 (tròn), 2 (trắng), 4 (đen), 8, 16, 32; dots 0/1; triplet = nằm trong nhóm tam liên của ph…
interface ScoreEvent
interface ScoreVoice
interface ScoreStaff
interface ScoreMeasure
interface QuantizeStats
interface ScoreModel
function barsOf(tempoMap: readonly TempoPoint[], endTick: number, ppq = NOTATION_PPQ): Bar[]   // Danh sách ô nhịp phủ [0, endTick) theo dấu nhịp trong tempoMap (đổi nhịp giữa ô thì bắt đầu ô mới tại điểm đổ…
function estimateKey(notes: readonly { pitch: number; startTick: number; endTick: number }[]):    // Krumhansl–Schmuckler trên toàn bài, trọng số theo độ dài nốt.
interface QuantizeInput   // ───────────────────────────── chính ─────────────────────────────
function quantize(input: QuantizeInput, options: QuantizeOptions = {}): ScoreModel
function validateScore(model: ScoreModel): string[]   // Kiểm cấu trúc: mọi giọng mọi ô có tổng độ dài = độ dài ô và các sự kiện liền nhau. Trả danh sách lỗi (rỗng = …
```

#### `packages/render-core/src/notation/spelling.ts`

Cách viết cao độ theo giọng (REQ-NOTATION-01): pc → chữ cái + dấu hoá. Hàm thuần, dùng chung cho engraver và test.

```text
const MAJOR_KEY_NAMES
const MINOR_KEY_NAMES
interface Spelled
function keyName(fifths: number, mode: 'major' | 'minor'): string   // Tên giọng kiểu VexFlow ("Eb", "C#m"). fifths −7…7.
function spellingTable(fifths: number, mode: 'major' | 'minor'): Spelled[]   // Bảng pc → cách viết. Nốt trong âm giai theo hoá biểu; nốt ngoài âm giai: tự nhiên nếu có, không thì thăng (gi…
function vexKey(pitch: number, table: readonly Spelled[]): string   // Khoá nốt kiểu VexFlow: "c#/4", "fx" viết "f##". Quãng tám theo chữ cái (Si thăng 4 = Đô 5 về âm).
```

#### `packages/render-core/src/notation/types.ts`

NotationLayout (D-63, Technical Design §5.11): bản nhạc đã dàn trang, dữ liệu thuần (JSON/structured clone được).

```text
type PathData   // Lệnh đường vẽ nén thành mảng số: [op, ...args]* với op 0 = M x y, 1 = L x y, 2 = C x1 y1 x2 y2 x y, 3 = Q x1 …
const PATH_ARGS
interface NotationItem   // Một phần tử vẽ. `o` = chỉ số chủ (nốt) trong `owners`, −1 = phần tĩnh (khuông, khoá, móc nối…). k = 0 tô đườn…
interface NotationOwner   // Chủ của một nhóm phần tử: một hợp âm/nốt của bản nhạc, nối về nốt AST để sáng đúng lúc (giây thật, không lượn…
interface NotationSystem   // Một hàng (system) của trang: phạm vi dọc và mốc thời gian → x (đơn điệu) cho vạch phát.
interface NotationPage
interface NotationWarning
interface NotationLayout
function pageIndexAt(layout: NotationLayout, t: number): number   // Trang chứa thời điểm t (tìm nhị phân theo `start`).
function systemXSmooth(s: NotationSystem, t: number, h: number): number   // x trung bình của vạch phát trong cửa sổ [t − h, t + h] (tính đúng bằng tích phân, không lấy mẫu). Dùng cho ch…
function systemXSteady(s: NotationSystem, t: number): number   // Cuộn đều: x của vạch phát đi theo MỘT đường thẳng theo thời gian (tốc độ không đổi suốt bài), không theo từng…
function itemSpanY(it: NotationItem, glyphs: readonly PathData[]): readonly [number, number]   // Khoảng dọc thật của phần tử trong trang (đơn vị trang): nốt có dòng kẻ phụ, móc, số ô nhịp… có thể vượt ra ng…
function layoutExtentY(lay: NotationLayout): readonly [number, number]   // Khoảng dọc của cả bản dựng (mọi trang), không hẹp hơn [0, maxHeight]. Đệm theo layout.
function systemX(s: NotationSystem, t: number): number   // x của vạch phát trong một hàng tại t (nội suy tuyến tính giữa các mốc).
```

#### `packages/render-core/src/notation/widget.ts`

Widget Bản nhạc (REQ-WIDGET-09, D-63): vẽ NotationLayout đã dựng sẵn theo t. Không lượng tử hoá, không VexFlow ở đây:

```text
interface NotationProps
const DEFAULT_NOTATION
function notationInkFor(background: string): Pick<NotationProps, 'inkColor' | 'playedColor' | 'auraColor'>   // Màu mực hợp với nền khung: nền sáng (độ sáng tương đối > 0,5) dùng mực tối, nền tối dùng mực sáng. Dùng khi t…
const NOTATION_MUSIC_FONTS   // Phông nhạc chọn được; bản cũ đọc USER thì về BRAVURA kèm cảnh báo (WARN_PRESET_VALUE).
const NOTATION_ENGRAVE_KEYS   // Thuộc tính ảnh hưởng bản dựng: đổi một trong số này thì phải engrave lại (khoá đệm).
function zoomAt(p: Pick<NotationProps, 'zoom' | 'zoomMode' | 'zoomMs'>, head: boolean, on: number, off: number, t: number): number   // Hệ số phóng to của một chủ tại t (1 = bình thường).
const RING_HEAD_RADIUS   // Bán kính đầu nốt (đơn vị trang của engraver: khoảng cách hai dòng kẻ = 10, đầu nốt rộng ~12): gốc để nhân với…
function ringAt(p: Pick<NotationProps, 'ring' | 'ringSize' | 'ringMs' | 'ringAlpha'>, age: number):    // Vòng nốt tại tuổi `age` (giây kể từ lúc nốt vào): bán kính theo bội số đầu nốt (1 → ringSize, ease-out bậc ba…
interface MusicPos   // Vị trí nhạc liên tục tại t: số phách và số ô nhịp đã qua kể từ đầu bài (có phần lẻ).
function auraAt(p: Pick<NotationProps, 'aura' | 'auraShape' | 'auraEvery' | 'auraGlow' | 'auraMin'>, t: number, pos?: MusicPos): number   // Độ sáng cả bản nhạc tại t (0 … auraGlow). Thuần theo (props, t, vị trí nhạc); thiếu vị trí nhạc thì BEAT/BAR …
const WRITE_LEAD   // Phần sớm của writeMs: nốt bắt đầu được viết trước lúc vang nửa writeMs, nên lúc vang đã viết được một nửa.
function writeAt(p: Pick<NotationProps, 'reveal' | 'writeMs'>, on: number, t: number): number   // Mức đã viết của một phần tử thuộc nốt bắt đầu lúc `on` (0 = chưa viết, 1 = đủ). reveal NONE luôn 1.
function erasePicked(p: Pick<NotationProps, 'erase' | 'eraseAmount' | 'eraseSeed'>, o: NotationOwner, index: number): boolean   // Chủ này có bị xoá không: AFTER = mọi chủ; RANDOM = phần eraseAmount số chủ, chọn tất định theo (id nốt, erase…
function barsAfter(g: BarGrid, t: number, n: number): number   // Giây sau `n` ô nhịp kể từ `t` (có phần lẻ), theo lưới ô nhịp của bài.
function eraseAt(p: Pick<NotationProps, 'eraseAfterBars' | 'eraseMs'>, off: number, t: number, after?: (t: number, bars: number) => number): number   // Mức đã xoá của một chủ kết thúc lúc `off` (0 = còn nguyên, 1 = đã xoá hết). `after` đổi (giây, số ô) → giây; …
function itemSpanX(it: NotationItem, glyphs: readonly PathData[]): readonly [number, number]   // Hộp bao theo chiều ngang của một phần tử (đơn vị trang), có lề nhỏ cho bề dày nét. Đệm theo phần tử.
function visibleItemIndexes(items: NotationItem[], glyphs: readonly PathData[], vis0: number, vis1: number): number[]   // Chế độ Cuộn: chỉ số của các phần tử cắt khoảng [vis0, vis1] theo x, theo đúng thứ tự trong `items` (thứ tự vẽ…
function notationFit(lay: NotationLayout, W: number, H: number, pageH: number, align: NotationProps['align'])   // Phép đặt trang vào khung widget: tỉ lệ theo bề rộng và chiều cao thật của bản dựng (kể cả nốt có dòng kẻ phụ …
const STAFF_WINDOW   // Cửa sổ dọc (đơn vị trang của engraver: khuông trên có dòng kẻ ở y 70–110, khuông dưới ở 170–210) cho `staffVi…
const STAFF_SPLIT_Y   // Ranh giới dọc giữa khuông trên và khuông dưới (đơn vị trang của engraver).
const SCROLL_SMOOTH_SEC   // Cửa sổ làm trơn tốc độ cuộn (giây, nửa bề rộng).
function notationPrims(lay: NotationLayout, p: NotationProps, W: number, H: number, t: number, trackColor: (track: number) => string | undefined, pos?: MusicPos, after?: (t: number, bars: number) => number): Primitive[]   // Primitive của một khung: mỗi phần tử của trang hiện tại thành một PathPrim (màu theo trạng thái nốt), nốt đan…
const notationRenderer
```

#### `packages/render-core/src/noteEnvelope.ts`

Đường bao của nốt (T-141, dùng lại ở T-142): mức 0..1 của một nốt tại t, chỉ tính từ thời điểm nốt và cường độ (tất định, không giữ

```text
type NoteRelease   // Cách mức đi xuống sau khi nốt dứt: nhả đều về 0 trong `releaseSec`, hoặc đứng `hold` giây rồi rơi `fall` (phầ…
function fallDrop(fall: number, gravity: number, hold: number, dt: number): number   // Quãng đã rơi (phần thang) sau `dt` giây.
function releaseSeconds(rel: NoteRelease): number   // Số giây (sau khi nốt dứt) để mức chắc chắn về 0; `fall` phải > 0 hoặc `gravity` > 0.
function noteLevel(n: Pick<ASTNote, 'startTimeSeconds' | 'endTimeSeconds' | 'velocity'>, t: number, attackSec: number, rel: NoteRelease): number   // Mức 0..1 (velocity × đường bao) của một nốt tại `t`; trước khi nốt bắt đầu là 0.
function forEachSoundingNote(ti: TrackIndex, t: number, attackSec: number, rel: NoteRelease, visit: (n: ASTNote, level: number) => void): void   // Gọi `visit` cho mọi nốt của track còn mức > 0 tại `t` (tìm nhị phân theo chỉ mục nốt, không quét cả bài).
const NOTE_COLUMNS   // Cột của nguồn nốt: mỗi track một cột, hoặc mỗi phím một cột (dải phím phủ nốt của các track).
type NoteColumns
function noteColumnLevels(tracks: readonly TrackIndex[], by: NoteColumns, t: number, attackSec: number, rel: NoteRelease): Float64Array   // Mức từng cột tại `t` (lớn nhất trong các nốt của cột). Track ẩn hoặc không có nốt bị bỏ; không còn track nào …
```

#### `packages/render-core/src/noteGrid.ts`

Lưới nốt (NOTE_GRID, D-77, T-139): một widget thay cho Mật độ nốt (DENSITY), Tổng quan bản phối (ARRANGEMENT) và Lưới chấm (DOTS).

```text
const GRID_ROWS
const GRID_SPANS
const GRID_LIGHTS
const GRID_SHAPES
const GRID_MARKS
const GRID_STEPS   // Số ô lưới mỗi nốt tròn khi hiện quanh vạch phát: 16 = mỗi cột một móc kép.
type GridRows
type GridSpan
type GridLight
type GridShape
type GridMark
interface NoteGridProps
const DEFAULT_NOTE_GRID
const LEGACY_GRID_TYPES   // Loại cũ đọc được và đổi thành NOTE_GRID khi đọc preset (lược đồ 0.9.0).
type LegacyGridType
const isLegacyGridType = (t: unknown) =>
function legacyGridProps(type: LegacyGridType, raw: unknown): Obj   // Thuộc tính thô của một widget loại cũ → thuộc tính thô của NOTE_GRID (còn qua bộ kiểm). Chỉ lấy các khoá loại…
function gridPitchRange(p: Pick<NoteGridProps, 'pitchRangeMode' | 'pitchMin' | 'pitchMax'>, tracks: readonly TrackIndex[]): [number, number]   // Dải cao độ khi hàng theo cao độ: theo nốt có trong các track (bỏ trống) hoặc tự đặt.
const MAX_GRID_CELLS   // Trần số ô mỗi khung (cột × hàng) để lưới dày không làm chậm khung hình: quanh vạch phát / cả bài.
const noteGridRenderer
```

#### `packages/render-core/src/notes.ts`

Truy cập ngẫu nhiên theo thời gian (NFR-PERF-05): chỉ mục nốt theo track, tìm nốt đang vang tại t bằng tìm nhị phân.

```text
interface TrackIndex
interface TimelineIndex
function buildIndex(tracks: ProjectTrack[], duration: number): TimelineIndex
function notesInRange(ti: TrackIndex, t0: number, t1: number): ASTNote[]   // Các nốt trong [t0, t1] (giao với khoảng), theo thứ tự bắt đầu. Dùng cho cửa sổ nhìn của Piano Roll.
function activeNotes(ti: TrackIndex, t: number): ASTNote[]   // Nốt đang vang tại t: start <= t < end.
```

#### `packages/render-core/src/noteTransition.ts`

Chuyển cảnh nốt bốn pha (T-18, CUSTOMIZATION §3.2) và morph cùng họ hình (T-19, AD-11).

```text
interface NoteFx   // Trạng thái biến đổi của một nốt. Trung tính: dời 0, tỉ lệ 1, độ đục ×1, phát sáng +0.
const NEUTRAL_FX
interface NoteTransitionSpec
interface PhaseRipple   // Một vòng gợn gắn với một pha: toả từ đầu (`from` = start) hoặc cuối (`end`) nốt, bắt đầu `offset` giây sau mố…
const NOTE_TRANSITIONS   // Template dựng sẵn. `none` = Piano Roll thường (nốt trôi ngang, không biến đổi).
const NOTE_TRANSITION_NAMES
function noteFxAt(spec: NoteTransitionSpec, start: number, end: number, t: number, beatPhase = 0):    // Biến đổi của một nốt tại `t` và mức morph (0 = viên tròn, 1 = thanh đầy đủ). `beatPhase`: 0..1 trong nhịp, ch…
interface BoxLike
function applyNoteFx<B extends BoxLike>(r: B, fx: NoteFx, morph: number, restRadius = r.radius): B   // Áp biến đổi lên một hình chữ nhật nốt: morph độ dài (giữ mép trái) và bo góc, rồi co giãn quanh tâm, dời theo…
function morphRoundRect(a: { w: number; h: number; radius: number }, b: { w: number; h: number; radius: number }, k: number):    // Morph chữ nhật bo góc ↔ viên thuốc ↔ tròn: nội suy kích thước và bán kính bo. `k` 0..1. Bán kính tối đa luôn …
type Pt
function resamplePolygon(poly: readonly Pt[], n: number): Pt[]   // Lấy mẫu lại một đa giác kín về đúng `n` đỉnh, cách đều theo chu vi, bắt đầu từ đỉnh đầu: điều kiện để morph đ…
function morphPolygon(a: readonly Pt[], b: readonly Pt[], k: number): Pt[]   // Morph hai đa giác bất kỳ: cùng lấy mẫu về cùng số đỉnh (lớn hơn trong hai, tối thiểu 3) rồi nội suy từng đỉnh.
function rippleAt(spec: NoteTransitionSpec, start: number, t: number, h: number):    // Vòng gợn tại t (thuần): bán kính (theo chiều cao nốt `h`) và độ đục; ngoài khoảng gợn → null.
function phaseRipplesAt(spec: NoteTransitionSpec, start: number, end: number, t: number, h: number):    // Các vòng gợn theo pha tại t (thuần): bán kính (theo chiều cao nốt `h`, lớn tới 1 + 3·amount), độ đục và mốc t…
const MAX_SHATTER_PIECES   // Số mảnh tối đa mỗi nốt và tổng mỗi khung hình (ngân sách: giữ chi phí vẽ có chặn dù bản nhạc dày).
const MAX_SHATTER_SHARDS_PER_FRAME
interface Shard   // Một mảnh vỡ: hộp chưa xoay (x, y, w, h), góc xoay (độ, quanh tâm hộp) và độ đục 0..1.
function hashId(id: string): number   // Băm chuỗi id nốt thành số nguyên không dấu (FNV-1a) làm hạt giống cho các mảnh.
function shatterShards(spec: NoteTransitionSpec, id: string, end: number, t: number, box: { x: number; y: number; w: number; h: number }, budget = MAX_SHATTER_SHARDS_PER_FRAME): Shard[]   // Mảnh vỡ của một nốt tại `t` (thuần, tất định theo (id, seed, t): không Date/Math.random). `box` là hộp nốt lú…
```

#### `packages/render-core/src/noteTransitionCustom.ts`

Chuyển động nốt do người dùng tự dựng (T-18, T-24 `note-transition`; 0.15.0): một tham số hoá JSON nhỏ gọn, KHÔNG có biểu thức tự do.

```text
interface CustomPhase
interface CustomNoteTransition
const CUSTOM_TRANSITION   // Giá trị của `transition` khi dùng dữ liệu tự dựng (`transitionCustom` của Piano Roll).
const NOTE_TRANSITION_CHOICES   // Mọi giá trị hợp lệ của `transition`: template dựng sẵn và `custom`.
const CUSTOM_PHASES
type CustomPhaseName
const CUSTOM_CHANNELS
type CustomChannel
const CUSTOM_LIMITS   // Miền hợp lệ [nhỏ, lớn] của từng kênh và độ dài pha (ms); ngoài miền thì kẹp kèm cảnh báo.
const CUSTOM_NEUTRAL   // Giá trị trung tính của từng kênh.
const DEFAULT_CUSTOM_TRANSITION   // Khởi điểm khi chọn "Tuỳ chỉnh": nốt bật to dần, nảy cao lúc chạm, mờ nhẹ khi tắt.
function sanitizeCustomTransition(S: Sanitizer, v: unknown, path: string): CustomNoteTransition   // Đọc dữ liệu tự dựng từ nguồn ngoài (scene, gói preset): thiếu → mặc định, ngoài miền → kẹp kèm cảnh báo, khoá…
function customToSpec(c: CustomNoteTransition): NoteTransitionSpec   // Đổi dữ liệu tự dựng (đã qua sanitizeCustomTransition) thành NoteTransitionSpec để noteFxAt dùng. Nhớ theo đối…
function resolveNoteTransition(name: string | undefined, custom?: CustomNoteTransition): NoteTransitionSpec | undefined   // Template hiệu lực của một Piano Roll: tên dựng sẵn, hoặc `custom` kèm dữ liệu (thiếu dữ liệu → mặc định). `no…
```

#### `packages/render-core/src/packPreview.ts`

Ảnh xem trước của gói preset (T-31): dựng bằng ĐÚNG Render Core nên ảnh nhúng trong gói, ảnh hộp "xem trước khi áp" và ảnh preset:check giống nhau.

```text
const PACK_PREVIEW_BOX   // Khung chứa ảnh xem trước nhúng trong gói (điểm ảnh). Scene không phải 16:9 thì vừa khít trong khung này.
type PackPreviewKind
function packPreviewScene(kind: PackPreviewKind, data: unknown): SceneDocument | null   // Scene để vẽ ảnh xem trước của nội dung một gói: scene → chính nó; kiểu nốt → khung mặc định với kiểu đó; hạt …
function packPreviewSize(scene: Pick<SceneDocument, 'canvas'> | null, box = PACK_PREVIEW_BOX):    // Cỡ ảnh (điểm ảnh) của một scene: vừa khít trong `box`, giữ tỉ lệ khung.
function drawEasePreview(ctx: RenderCtx, bezier: readonly number[], width: number, height: number): void   // Đồ thị đường cong easing cubic-bezier (x1, y1, x2, y2): lưới, đường chéo mờ, hai tay cầm, đường cong.
function renderPackPreview(kind: PackPreviewKind, data: unknown, target: Omit<RenderTarget, 'width' | 'height'>, opts: { box?: { width: number; height: number }; ast?: UnifiedProjectAST; derived?: Derived } = {}):    // Vẽ ảnh xem trước của một gói vào `target.ctx`. `opts.ast`/`opts.derived`: dữ liệu dự án đang mở (chỉ có nghĩa…
```

#### `packages/render-core/src/parenting.ts`

Parenting (ANIMATION-CATALOG §6, v1.0): `WidgetSpec.parent` = id widget cha. Mỗi khung, con nhận thêm phần THAY ĐỔI của cha so với tư thế tĩnh

```text
const MAX_PARENT_DEPTH   // Sâu tối đa của chuỗi cha (chặn dữ liệu bệnh lý).
type ParentProblem
function resolveParents(widgets: readonly { id: string; parent?: string }[]):    // Cha hợp lệ của từng widget (id → id cha), xét theo thứ tự trong tài liệu: bỏ cha không tồn tại, cạnh tạo vòng…
type Mat   // Ma trận affine 2D [a, b, c, d, e, f]: x' = a·x + c·y + e, y' = b·x + d·y + f (như CanvasRenderingContext2D.tr…
const IDENTITY
const mul = (m: Mat, n: Mat) =>
function invert(m: Mat): Mat
const apply = (m: Mat, x: number, y: number) =>
function widgetMatrix(L: WidgetLayout, rotDeg: number, fx?: Pick<WidgetFx, 'dx' | 'dy' | 'sx' | 'sy'>): Mat   // Toạ độ trong widget (góc trái trên = 0,0) → toạ độ khung, đúng chuỗi phép của renderFrame: dời tới điểm neo (…
const deltaMatrix = (current: Mat, rest: Mat) =>   // Phần thay đổi của một widget so với tư thế tĩnh: hiện tại · tĩnh⁻¹ (toạ độ khung → toạ độ khung).
```

#### `packages/render-core/src/particles.ts`

Widget Particles (T-20, AD-10): hạt KHÔNG TRẠNG THÁI. Mỗi nốt bắt đầu trong `life` giây gần nhất sinh `perNote` hạt; vị trí và độ đục của mỗi hạt là

```text
interface ParticleProps
const DEFAULT_PARTICLES
function hash32(a: number, b: number, c: number): number   // Băm 32 bit (kiểu murmur/xorshift-multiply), thuần số nguyên nên giống nhau ở mọi trình duyệt.
const unit = (a: number, b: number, c: number) =>   // Số "ngẫu nhiên" ổn định trong [0, 1).
function strHash(s: string): number   // FNV-1a của chuỗi (định danh nốt → số).
type ParticleEmitter   // `emitter`: (cao độ, giây) → điểm xuất phát, hoặc null khi nốt nằm ngoài tầm của Piano Roll (không sinh hạt). …
function particlePrims(p: ParticleProps, W: number, H: number, t: number, tracks: LayoutCtx['tracks'], emitter?: ParticleEmitter): Primitive[]
const particleRenderer
const particlesInCanvasSpace = (w: { type: string; properties: unknown }) =>   // Hạt `NOTE` vẽ thẳng trong toạ độ khung video: không dời, không xoay, không cắt theo khung widget.
```

#### `packages/render-core/src/pianoroll.ts`

Bố cục Piano Roll thuần (không vẽ): trả danh sách hình chữ nhật theo pixel. Cùng đầu vào → cùng đầu ra ở Preview và Export.

```text
interface PianoRollOptions
interface NoteRect
const MIN_CLIP_PX   // Bề ngang tối thiểu (px) của mảnh nốt bị cắt ở biên trang (chế độ trang); hẹp hơn thì không vẽ.
function layoutPianoRoll(index: TimelineIndex, tempoMap: TempoPoint[], t: number, o: PianoRollOptions): NoteRect[]
interface KeyRect
function layoutKeyboard(index: TimelineIndex, t: number, o: { height: number; pitchMin: number; pitchMax: number; style?: Partial<KeyboardStyle>; noteStyle?: StyleConfig; reach?: number }): KeyRect[]   // `reach`: bề dài thật của dải phím tính từ mép xa (T-59: làn xoay kéo dài bàn phím ra mép làn); phần phím trắn…
interface FlowFrame   // ---- Góc chảy tự do (T-59, REQ-WIDGET-01). Làn nốt dựng trong hệ toạ độ riêng (u: thời gian, tương lai về +u;…
function flowFrame(W: number, H: number, angle: number, mirror = false): FlowFrame
function flowPoint(f: FlowFrame, u: number, v: number):    // Điểm trên làn → điểm trong khung widget.
function flowChord(f: FlowFrame, u: number): [number, number] | null   // Đoạn của đường u = const (vuông góc hướng chảy) nằm TRONG khung widget, theo toạ độ làn [v đầu, v cuối] (T-59…
function flowInside(f: FlowFrame, u: number, v: number): boolean   // Điểm làn (u, v) có nằm trong khung widget không.
function flowPoly<T extends { pts: readonly number[] }>(f: FlowFrame, q: T): T   // Đa giác trên làn (mũi tên vạch phát) → trong khung: đổi từng đỉnh bằng `flowPoint` (T-59: trước đây giữ toạ đ…
function flowRect(f: FlowFrame, r: RectPrim): RectPrim   // Hình chữ nhật trên làn → hình chữ nhật trong khung (góc bội 90°: vẫn thẳng trục, đổi rộng/cao; góc khác: xoay…
function flowLabel(f: FlowFrame, o: { cu: number; cv: number; ax: number; align: 'left' | 'center' | 'right'; text: string; size: number; color: string; alpha: number; font: string; weight: number; maxWidth?: number; upright: boolean }): TextPrim   // Nhãn chữ một dòng đặt theo TÂM (cu, cv) trên làn. `upright`: chữ luôn đứng thẳng (chỉ dời điểm neo); không th…
```

#### `packages/render-core/src/placeholders.ts`

Chỗ giữ trong mẫu chữ (T-73, SRS REQ-GRAPHICS-19, BRD D-60/OI-18): `{tên}`, `{tên:định_dạng}`, `{{` ra dấu `{`.

```text
type PV   // Giá trị của một chỗ giữ. Chữ trơn: không nhận định dạng. Số: `{bpm:0.0}`. Thời gian (giây): `{time:m:ss}`. Da…
type PlaceholderKind
const numV = (num: number, text?: string) =>   // Số có chữ mặc định riêng (ví dụ phần trăm kèm "%"); có định dạng thì dùng `num`.
const timeV = (sec: number) =>   // Thời gian theo giây; mặc định `m:ss` (làm tròn xuống).
const listV = (items: readonly string[]) =>
function kindOf(v: PV): PlaceholderKind   // Kiểu của giá trị.
function formatValid(kind: PlaceholderKind, fmt: string): boolean   // Định dạng này có hợp lệ với kiểu giá trị không (kiểm lúc đọc preset, không cần giá trị).
function formatValue(v: PV, fmt?: string): string | null   // Giá trị → chữ. Không có định dạng thì dùng mặc định của giá trị. Định dạng sai kiểu → null (chỗ gọi giữ nguyê…
type Token
function parseTemplate(template: string): Token[]   // Tách mẫu: `{{` → chữ `{`; `{tên}` / `{tên:định_dạng}` → chỗ giữ (tên chữ-số-gạch dưới, bắt đầu bằng chữ). Còn…
const PLACEHOLDER_KINDS   // Kiểu giá trị mà từng tên chỗ giữ có thể mang (một tên có thể hai kiểu: `{total}` là số nốt ở bộ đếm, là thời …
const GLOBAL_KEYS   // Tên chỗ giữ dùng chung, dùng được ở mọi chữ (D-60). Widget có thể che bằng giá trị riêng cùng tên.
const ALIAS_KEYS   // Tên cũ còn đọc được nhưng không gợi ý: `{tempo}` = `{bpm}` (cùng giá trị, cùng cách hiện) để preset cũ không …
function checkTemplate(template: string, known: readonly string[]):    // Chỗ giữ lạ và định dạng sai trong mẫu (để cảnh báo khi đọc preset). `known`: tên được phép.
```

#### `packages/render-core/src/prims.ts`

Kiểu primitive và hợp đồng widget (tách khỏi render.ts để widget và renderFrame không import vòng).

```text
type ElKind   // Loại phần tử bên trong widget animate được bằng khoá `el:` (D-66, T-22 bản 1.1): cột Phổ tần, track Piano Rol…
interface ElTag   // Thẻ phần tử renderer gắn vào primitive (D-66): loại, chỉ số theo thứ tự ổn định của renderer và tổng số phần …
interface Derived   // Dữ liệu dẫn xuất: tính một lần ngoài vòng vẽ (Technical Design §4).
interface RectPrim
interface TextPrim   // Chữ một dòng. `y` là đường baseline; `x` là điểm neo theo `align`.
interface PathPrim   // Một phần tử bản nhạc (D-63): đường vẽ hoặc dãy glyph của NotationLayout, đặt bằng phép (tx, ty, s) vào toạ độ…
interface ImagePrim   // Ảnh của phiên (T-21): vẽ ô nguồn (sx, sy, sw, sh) của bitmap `asset` (Derived.images) vào hộp (x, y, w, h).
interface PolyPrim   // Đường gấp khúc / đa giác (vòng quãng năm, cung tiến độ, lưới…): `pts` là toạ độ phẳng [x0, y0, x1, y1, …] (pt…
type Primitive   // Hình học thuần, đơn vị pt trong toạ độ widget.
function arcPts(cx: number, cy: number, r: number, a0: number, a1: number, segPerTurn = 96): number[]   // Điểm của cung tròn tâm (cx, cy) bán kính r, từ góc a0 tới a1 (độ, 0 = đỉnh, theo chiều kim đồng hồ); số đoạn …
const poly = (pts: readonly number[], o: Partial<Omit<PolyPrim, 'kind' | 'pts'>> = {}) =>   // Primitive đa giác/đường với giá trị mặc định (không tô, không nét đứt).
interface LayoutCtx
interface WidgetRenderer
```

#### `packages/render-core/src/render.ts`

T-05: renderFrame + hợp đồng WidgetRenderer (Technical Design §5.1–5.2). Preview và Export gọi cùng hàm này,

```text
interface RenderCtx   // Ngữ cảnh vẽ đủ cho renderFrame (Canvas 2D và OffscreenCanvas đều có).
interface CanvasGradientLike
interface DrawEnv   // Phép biến đổi đang áp khi vẽ một widget: cần cho đổ bóng chữ, vì shadowOffset/shadowBlur của Canvas tính theo…
interface RenderTarget   // `width`/`height` theo điểm ảnh thật của đích vẽ.
interface ScratchCanvas   // `canvas` là nguồn vẽ được bằng `drawImage` của đích chính (HTMLCanvasElement/OffscreenCanvas).
const isHarmonicTrack = (name: string) =>   // Tên track nhạc cụ hoà âm (Chord Detection chọn trước, T-06): piano, keys/keyboard, guitar, organ, Rhodes/EP, …
const isDrumTrackIndex = (ti: TrackIndex) =>   // Track trống: kênh 10 (GM) chiếm đa số nốt hoặc tên Drums/Percussion… (cùng quy tắc P-09/T-41).
function firstMelodicTrack(tracks: readonly TrackIndex[], harmonic = false): TrackIndex | undefined   // AUTO_ASSIGN_FIRST_MELODIC (T-06): track đang hiện có nốt, bỏ track trống. Chord Detection (`harmonic`) chọn t…
const trackRangeAt = (spec: Pick<WidgetSpec<unknown>, 'trackRanges'>, t: number) =>   // Đoạn đổi track (T-52) đang hiệu lực tại `t`: đoạn đầu tiên (theo `from`) chứa t; không có → undefined.
function tracksFor(spec: WidgetSpec<unknown>, index: TimelineIndex, t?: number): TrackIndex[]   // Chọn track cho widget theo trackMappingMode (SRS REQ-STORAGE-02). Có `t` và widget có `trackRanges` (T-52): t…
function pianoRollPitchRange(p: PianoRollProps, tracks: TrackIndex[]): [number, number]   // Tầm cao độ của Piano Roll (mặc định CUSTOM 21–108): FIT_CONTENT lấy min/max của track được gán (±1), rỗng thì…
function pianoRollGeometry(p: Pick<PianoRollProps, 'keyboard' | 'playheadPositionRatio' | 'visibleSeconds'> & { scrollMode?: PianoRollProps['scrollMode'] }, width: number, t = 0, page?: { start: number; end: number })   // Hình học trục thời gian của Piano Roll (T-71). Tỉ lệ thời gian cố định: pt/giây = width / visibleSeconds, KHÔ…
function pianoRollLane(p: PianoRollProps, width: number, height: number, t: number, page?: { start: number; end: number })   // Hình học làn của Piano Roll ở góc chảy bất kỳ (T-59): mọi số theo toạ độ LÀN (xem `flowFrame`). Tỉ lệ thời gi…
function playheadHitAt(tracks: TrackIndex[], t: number, ms: number, pitchMin: number, pitchMax: number, style?: PianoRollProps['noteStyle']):    // Mức phản ứng của vạch phát tại t (0..1): nốt vừa bắt đầu trong `ms` vừa qua, tắt dần tuyến tính, nhân velocit…
function keyboardScaleAt(mode: KeyboardStyle['scale'], tonic: number | undefined, tracks: TrackIndex[], t: number):    // Thang âm đánh dấu trên bàn phím tại t (T-51/T-41): tập lớp cao độ và nốt chủ; null = tắt hoặc chưa đủ nốt để …
const KEY_WINDOW_SEC   // Cửa sổ nhận diện giọng cho đánh dấu thang âm (giây), như mặc định widget Giọng.
const pianoRollRenderer
const arrowHalfWidth = (playheadWidth: number) =>   // Nửa bề rộng đáy mũi tên vạch phát.
function chordAround(f: FlowFrame, u: number, half: number): [number, number] | null   // Giao của các đoạn khung cắt tại u − half, u, u + half (khung lồi nên cả dải bề ngang `half` nằm trong khung).
function playheadPrims(p: Pick<PianoRollProps, 'playheadColor' | 'playheadWidth' | 'playheadStyle' | 'playheadArrows' | 'playheadLength' | 'playheadGlow' | 'playheadHit'> & { playheadRound?: boolean }, u: number, laneH: number, pitchSpan: number, hit: { k: number; color: string | null }, chord?: [number, number]): RectPrim[]   // Vạch phát (T-58) trên làn, vuông góc với hướng chảy, căn giữa theo chiều cao làn. Kiểu LINE mặc định ra đúng …
function playheadArrowPrims(p: Pick<PianoRollProps, 'playheadColor' | 'playheadWidth' | 'playheadArrows' | 'playheadLength'>, u: number, laneH: number, pitchSpan: number, chord?: [number, number]): PolyPrim[]   // Đầu mũi tên hai đầu của vạch phát (T-58): hai tam giác đặc chỉ vào trong, nằm gọn trong đoạn vạch. Rỗng khi `…
function keyLabels(f: FlowFrame, keys: KeyRect[], ks: KeyboardStyle, kb: number, kbU: number, rowH: number, naming: NoteNaming, upright: boolean): TextPrim[]   // Tên nốt trên phím (T-51, P-12). Cỡ chữ theo chiều cao một hàng phím; quá nhỏ (< 5 pt) thì không vẽ. Tâm nhãn …
const WIDGET_RENDERERS   // Bảng renderer theo loại. Widget chưa có renderer được bỏ qua khi vẽ (vẫn giữ trong Scene).
const buildSceneHud = (scene: SceneDocument, ast: UnifiedProjectAST, index: TimelineIndex) =>   // HudData cho một scene: số đếm, lưới ô nhịp và hợp âm của mọi widget Chord Detection. Gọi ở bước derived (một …
function animatedAt(scene0: SceneDocument, derived0: Derived, ast: UnifiedProjectAST, t: number, onExprIssue?: BindCtx['onExprIssue']): (id: string) => ReturnType<typeof resolveAnimated> | undefined   // Hoạt hình đã tính của mọi widget trong scene tại t, NGOÀI khung vẽ (Editor, Bake; T-29): đệm theo widget, có …
function animationSampler(scene0: SceneDocument, derived0: Derived, ast: UnifiedProjectAST): (widgetId: string, path: string, t: number) => KeyValue | undefined   // Bộ lấy mẫu giá trị THÔ của một hoạt hình (`widgetId`, `path`) theo thời gian, cùng hàm mà khung hình dùng (kể…
function layoutFrame(scene0: SceneDocument, derived0: Derived, ast: UnifiedProjectAST, t: number, renderers = WIDGET_RENDERERS)
interface FrameEntry   // Một lớp đã dựng của khung: primitive (toạ độ trong widget), chuyển động cấp widget, phần thay đổi của chuỗi c…
interface FrameOptions   // Tuỳ chọn khung (T-55): `transparent` = không tô màu nền và không vẽ ảnh nền (xuất PNG có kênh trong suốt); `l…
function renderFrame(scene0: SceneDocument, derived: Derived, ast: UnifiedProjectAST, t: number, target: RenderTarget, scale: number, renderers = WIDGET_RENDERERS, opts: FrameOptions = {}): void
function clipReveal(c: RenderCtx, r: WidgetReveal, W: number, H: number): void   // Cắt vùng vẽ theo phần đang lộ của widget (toạ độ cục bộ, gốc ở góc trên trái widget). Vòng cung vẽ bằng đa gi…
function drawPrimitives(g: RenderCtx, prims: Primitive[], env0: DrawEnv = { scale: 1, rotation: 0 }): void   // Chỉ vẽ, không tính nghiệp vụ. Mọi trạng thái ctx bị đổi (alpha, shadow) được trả về mặc định sau mỗi hình.
function featherFilter(feather: number, k: number): string   // Chuỗi `ctx.filter` làm mềm viền mặt nạ: `feather` pt × `k` điểm ảnh đích mỗi pt; rỗng khi không mờ.
```

#### `packages/render-core/src/rough.ts`

Nét tay tất định cho widget ngoài Bản nhạc (REQ-GRAPHICS-20, T-94): Piano Roll (khung nốt), Hình, Phổ tần dạng đường, Khung ô.

```text
interface Rough   // Thông số rung của một phần tử: amp = độ rung (0–6), step = bước boil, id = băm của widget + chỉ số phần tử.
interface RoughProps   // Ba thuộc tính tuỳ chọn chung (vắng = tắt): độ rung 0–6, số lần đổi nét mỗi giây 0–24 (0 = rung cố định), hạt …
const ROUGH_DEFAULTS
function roughAt(p: Partial<RoughProps>, t: number, key = ''): Rough | undefined   // Rung tại t của widget (vắng/0 = tắt). `key` thường là id widget.
const roughItem = (r: Rough, k: number) =>   // Bản rung riêng cho phần tử thứ k của widget (mỗi nốt, mỗi đường một nét khác nhau).
function roughPoints(pts: readonly number[], closed: boolean, r: Rough): number[]   // Làm rung một đường gấp khúc [x0, y0, x1, y1, …]: chia đoạn dài thành bước ≤ 8 pt rồi dời mỗi điểm theo nhiễu …
function rectPoints(x: number, y: number, w: number, h: number, radius: number): number[]   // Đường bao (đa giác) của hộp bo góc; góc bo xấp xỉ bằng 4 đoạn.
function applyRough(prims: Primitive[], r: Rough | undefined, only: (p: Primitive) => boolean = () => true): Primitive[]   // Áp nét tay lên danh sách primitive (toạ độ widget, lúc layout): đa giác và đường PathPrim (chỉ đoạn thẳng) đư…
```

#### `packages/render-core/src/scene.ts`

T-05: SceneDocument (= Preset, SRS REQ-STORAGE-02) + kiểm/sửa lược đồ. Dữ liệu thuần, không DOM.

```text
const SCENE_SCHEMA_VERSION
const WIDGET_TYPES
type WidgetType
interface WidgetLayout   // `rotation`: độ, (−180, 180]. `anchor`: điểm neo xoay theo tỉ lệ khung widget (0..1), mặc định tâm (REQ-GRAPHI…
const DEFAULT_ANCHOR
type TrackMappingMode
interface WidgetSpec
interface TrackRange   // Một đoạn đổi tập track (T-52): `to = null` = tới hết bài; `tracks` = chỉ số track (`ProjectTrack.index`).
const MAX_TRACK_RANGES
interface PianoRollProps
interface CanvasSpec
interface SceneDocument
const flowAngleOf = (deg: number) =>   // Góc chảy về [0, 360).
const DEFAULT_PIANO_ROLL
const ASPECTS
function defaultScene(aspect: keyof typeof ASPECTS = '16:9'): SceneDocument   // Scene mặc định: một Piano Roll phủ kín khung. Bố cục mặc định theo nền tảng (9:16 cho người mới, KPI-04) chốt…
function pianoRollWidget(layout: Omit<WidgetLayout, 'anchor'> & { anchor?: WidgetLayout['anchor'] }, props: Partial<PianoRollProps> = {}, id = 'piano-roll-main'): WidgetSpec<PianoRollProps>
const ADDABLE_WIDGETS   // Loại widget người dùng thêm được từ Editor (có renderer).
function widgetDefaults(type: WidgetType): Record<string, unknown>   // Thuộc tính mặc định của một loại widget (bản sao sâu): mốc tham chiếu của nút ↺ khi widget chưa có bộ dựng sẵ…
const MAX_WIDGET_NAME   // Độ dài tối đa của tên lớp.
const normalizeWidgetName = (s: string) =>   // Tên lớp chuẩn hoá: bỏ khoảng trắng đầu/cuối, gộp khoảng trắng liền nhau, bỏ ký tự điều khiển.
const widgetNameKey = (s: string) =>   // Khoá so sánh tên (không phân biệt hoa/thường, không dấu cách thừa).
function newWidgetId(scene: SceneDocument, type: WidgetType): string   // Id mới không trùng trong scene: `<loại>-<n>`.
function createWidget(scene: SceneDocument, type: WidgetType, center?: { x: number; y: number }): WidgetSpec   // Widget mới với thuộc tính mặc định, đặt giữa khung (hoặc quanh `center`), nằm trên cùng (T-68: thêm widget từ…
function duplicateWidget(scene: SceneDocument, w: WidgetSpec, offset = 16): WidgetSpec   // Bản sao của widget (nhân bản): id mới, dời `offset` pt, nằm ngay trên bản gốc.
const cloneTextStyles = (set: TextStyleSet) =>   // Bản sao sâu của bộ kiểu chữ (sửa kiểu trong một scene không đụng bộ mặc định đã đóng băng).
type SceneWarningCode
interface SceneWarning
type SceneErrorCode
class SceneError extends Error
  constructor(message: string, path: string, code: SceneErrorCode = 'ERR_PRESET_INVALID', extra: Record<string, unknown> = {})
const PRESET_LIMITS   // Giới hạn khi đọc preset (NFR-SEC-04). Vượt thì `ERR_PRESET_INVALID` (kích thước tệp: `ERR_PRESET_TOO_LARGE`).
const UNSAFE_KEYS   // Khoá có thể làm bẩn nguyên mẫu đối tượng: bị bỏ ở mọi độ sâu.
function migrateScene(raw: unknown):    // Di trú theo từng bậc phiên bản, trên một bản sao (đối tượng vào không bị sửa). Trả bản đã lên `SCENE_SCHEMA_V…
function sanitizeScene(input: unknown, opts: { fonts?: readonly string[] } = {}):    // Đọc một preset/scene từ JSON thô. Trả scene hợp lệ + cảnh báo. `opts.fonts`: họ phông vẽ được (mặc định phông…
interface Sanitizer   // Bộ kiểm giá trị dùng chung (đóng gói từ sanitizeScene để mỗi widget kiểm theo đường dẫn riêng).
function silentSanitizer(styleIds?: ReadonlySet<string>): Sanitizer   // Bộ kiểm im lặng: kẹp về miền hợp lệ, không ghi cảnh báo. Dùng cho giá trị tính mỗi khung (thuộc tính đã anima…
function sanitizeWidgetProps(type: WidgetType, props: unknown, S: Sanitizer): Record<string, unknown> | null   // Thuộc tính của widget (trừ Piano Roll) qua đúng bộ kiểm của loại đó. Loại không có bộ kiểm (Piano Roll) → nul…
function sanitizeVisibility(S: Sanitizer, v: unknown, path: string): WidgetVisibility | undefined   // Khoảng hiển thị: danh sách khoảng (≤ MAX_RANGES), mỗi khoảng from ≥ 0, to > from hoặc null (tới hết bài); kho…
function sanitizeTrackRanges(S: Sanitizer, v: unknown, path: string): TrackRange[]   // Đoạn đổi tập track (T-52): tối đa MAX_TRACK_RANGES đoạn; mốc như khoảng hiển thị; chỉ số track nguyên ≥ 0, kh…
function sanitizePhases(S: Sanitizer, v: unknown, path: string): Phase[]   // Phase: mảng {name, start}; tên 1–60 ký tự, start ≥ 0; sắp theo start; hai phase cùng start thì giữ phase đầu.
```

#### `packages/render-core/src/shape.ts`

Lớp Hình (SHAPE, D-74, T-134; WIDGET-REVAMP §4.1): chữ nhật bo góc, elip, đa giác đều, sao, đường thẳng và đường tự do (Bézier, do Bút/Cọ vẽ hoặc

```text
const SHAPE_KINDS
type ShapeKind
const SHAPE_REPEATS
const MAX_REPEATER_COPIES   // Trần số bản của Repeater (kẹp khi đọc preset và khi animate).
interface ShapeRepeater   // Repeater (0.16.0, D-81 phần A, kiểu After Effects): bản thứ i (0 = bản gốc) là bản gốc qua phép biến đổi T áp…
const REPEATER_LIMITS
const DEFAULT_REPEATER
const MAX_CORNER   // Bo góc tối đa của Đa giác/Sao/Đường kín (pt).
const STROKE_CAPS
const STROKE_JOINS
interface ShapePath   // Một đường của PATH: điểm neo kèm tay nắm, toạ độ chuẩn hoá 0..1 theo khung widget: [x, y, inX, inY, outX, out…
interface ShapeProps
const DEFAULT_SHAPE
function shapeContours(p: ShapeProps, x: number, y: number, w: number, h: number): Contour[]   // Các đường (đã chia nhỏ thành đoạn thẳng, tất định) của hình trong hộp (x, y, w, h).
function roundCorners(pts: number[], r: number): number[]   // Bo góc một đa giác kín (0.16.0): mỗi đỉnh thay bằng cung tròn bán kính `r` tiếp xúc hai cạnh kề, chia CORNER_…
function flattenPath(q: ShapePath, x: number, y: number, w: number, h: number, noRepeat = false): number[]   // Bézier bậc ba của một đường PATH → điểm (pt). `noRepeat`: đường kín không lặp lại điểm đầu ở cuối (cho bo góc…
function trimContour(c: Contour, start: number, end: number, offset: number): Contour[]   // Cắt nét: phần [start, end] của đường theo độ dài (đường kín dời vòng theo offset). Trả các đoạn hở (đường kín…
function shapeInset(p: Pick<ShapeProps, 'stroke' | 'glow' | 'glowRadius'>): number   // Khoảng thu vào của hình so với mép widget (pt) trước khi kẹp: có phát sáng thì bằng độ toả, để quầng sáng khô…
function repeaterCopies(R0: ShapeRepeater | undefined, W: number, H: number): ShapeCopy[]   // Các bản của Repeater (0.16.0) trong khung W × H: bản i = T^i (xem ShapeRepeater). Bản quá nhỏ (tỉ lệ &lt; 1e-…
type ShapePaint   // Thuộc tính tô, nét, phát sáng dùng chung (Hình, Đường cong).
function shapePainter(p: ShapePaint, fillOn: boolean)   // Dựng PolyPrim theo thuộc tính tô/nét/nét đứt/phát sáng. `k`: tỉ lệ của bản sao (nét, nét đứt, độ toả co theo)…
function shapePrims(p: ShapeProps, W0: number, H0: number): Primitive[]   // Primitive của lớp Hình trong khung W × H.
const shapeRenderer
```

#### `packages/render-core/src/snap.ts`

Bắt dính khi kéo widget (SRS REQ-GRAPHICS-02, REQ-GRAPHICS-03). Hàm thuần: không DOM, không đồng hồ, tất định.

```text
interface Rect
type SnapLayout   // Khung của một widget: `anchor` vắng thì lấy tâm. `rotation` độ, chiều kim đồng hồ (cùng chiều `ctx.rotate`, t…
function normalizeAngle(deg: number): number   // Đưa góc về (−180, 180].
function rotatedBounds(l: SnapLayout): Rect   // Khung bao thẳng trục của widget sau khi xoay quanh điểm neo. Góc 0 trả đúng `x, y, width, height`.
function snapAngle(deg: number, opts: { shift?: boolean; step?: number } = {}): number   // Góc khi kéo tay nắm xoay: bắt dính bội số `step` (mặc định 15°); giữ Shift thì tự do. Kết quả chuẩn hoá về (−…
function rotateGroup<L extends SnapLayout>(group: readonly L[], delta: number): L[]   // Xoay cả nhóm widget thêm `delta` độ quanh tâm khung bao chung (REQ-GRAPHICS-03): điểm neo của từng widget qua…
function rotateAbout<L extends SnapLayout>(l: L, pivot: { x: number; y: number }, delta: number): L   // Xoay MỘT widget thêm `delta` độ quanh điểm `pivot` (toạ độ canvas): điểm neo quay quanh `pivot`, góc riêng cộ…
function oppositeCorner(l: SnapLayout, p: { x: number; y: number }):    // Góc ĐỐI DIỆN (toạ độ canvas) của góc gần điểm `p` nhất, theo hình đã xoay của widget (T-68: Alt-xoay quanh gó…
function toWidgetLocal(l: SnapLayout, px: number, py: number):    // Đổi điểm trên canvas về toạ độ trong widget (gốc ở góc trên trái khung chưa xoay). Dùng cho nhấp chọn widget …
function pointInWidget(l: SnapLayout, px: number, py: number): boolean   // Điểm (toạ độ canvas) có nằm trong hình đã xoay của widget không (tính cả cạnh).
interface Guide
interface SnapInput
interface Spacing   // Khoảng cách đều (Equal Spacing): ba khung bao thẳng hàng theo `axis`, hai khoảng hở `gaps` (từng cặp [đầu, cu…
interface SnapResult
function snap(i: SnapInput): SnapResult   // Thứ tự (mỗi trục độc lập): Smart Guides trước (cạnh/tâm của khung bao so với mép/tâm canvas và khung bao các …
```

#### `packages/render-core/src/spectrum.ts`

Widget Audio Spectrum (T-53, REQ-WIDGET-07): MỘT widget, hai hình dạng — LINE (cột xếp thẳng theo một đường, xoay mọi góc 0–360°)

```text
type SpectrumStyle   // Kiểu hiển thị (REQ-WIDGET-07, T-53): cột, vùng, đường, chấm (phổ tại t); dao động ký (sóng tức thời); sóng âm…
const SPECTRUM_STYLES
type PeakStyle   // Hình chấm đỉnh (T-130).
const PEAK_STYLES
const SPECTRUM_SHAPES   // Hình đặt cột (T-53): đường thẳng, vòng tròn, xoắn ốc Archimedes, đường tự vẽ (Bézier trong `path`).
type SpectrumShape
const SPRITE_FITS   // Cách đặt ảnh sprite vào thân cột: kéo giãn cả ảnh theo chiều cao cột, hoặc lặp ảnh (giữ tỉ lệ theo bề rộng cộ…
type SpriteFit
const DEFAULT_SPECTRUM_PATH   // Đường nền mặc định của hình PATH: một đường cong chữ S qua khung (toạ độ 0..1 theo khung widget, như lớp Hình…
const SEG_COLOR_MODES   // Màu các ô của cột LED (T-141): theo màu cột, hoặc dải theo hàng ô từ dưới lên.
type SegColorMode
const SPECTRUM_SOURCES   // Nguồn mức của cột (T-141): phổ âm thanh, hoặc nốt của các track widget.
type SpectrumSource
type FreqScale   // Thang tần số của trục cột.
interface SpectrumProps   // Nét tay (T-94): `rough`/`boilFps`/`roughSeed` tuỳ chọn, chỉ áp cho kiểu Đường và Dao động ký.
const DEFAULT_SPECTRUM
interface DerivedAudio   // Bảng đặc trưng trong `Derived` + offset (giây; dương = âm thanh trễ so với dự án, như audioOffsetMs).
function smoothedBands(ft: AudioFeatures, f: number, attackMs: number, releaseMs: number): Float64Array   // Giá trị mượt (0..255, kiểu số thực) của mọi dải tại khung `f`: bám lên theo attack, xuống theo release; đọc n…
function scaleEdge(scale: FreqScale, minHz: number, maxHz: number, k: number, n: number): number   // Biên tần số (Hz) thứ `k`/`n` giữa minHz và maxHz theo thang.
function poolBands(bands: Float64Array, ft: Pick<AudioFeatures, 'minHz' | 'maxHz' | 'bands'>, n: number, minHz: number, maxHz: number, scale: FreqScale = 'LOG'): Float64Array
function spectrumLevels(p: SpectrumProps, audio: Derived['audio'], t: number): Float64Array   // Mức 0..1 của từng cột tại `t` (trục thời gian dự án). Không có âm thanh → toàn 0.
interface SpriteInfo   // Ảnh sprite đã nạp (kích thước bitmap); thiếu = vẽ cột màu.
function spectrumCurve(p: SpectrumProps, W: number, H: number):    // Đường nền của SPIRAL/PATH: điểm (pt, toạ độ widget) và độ dài cộng dồn. Đường suy biến (độ dài ~0) thì về đoạ…
function spectrumPrims(p: SpectrumProps, W: number, H: number, levels: ArrayLike<number>, sprite?: SpriteInfo, tag = false): Primitive[]
function peakDrop(p: Pick<SpectrumProps, 'capFall' | 'peakHold' | 'peakGravity'>, dt: number): number   // Quãng đỉnh đã rơi (phần thang) sau `dt` giây kể từ khi đạt: đứng yên `peakHold` giây, rồi rơi với vận tốc đầu…
function peakCaps(p: SpectrumProps, audio: Derived['audio'], t: number): Float64Array   // Chấm đỉnh rơi chậm (tất định, không giữ trạng thái giữa các khung): đỉnh của từng cột là lớn nhất của (mức th…
function scopeSamples(p: SpectrumProps, audio: Derived['audio'], t: number): Float64Array   // Mẫu dạng sóng (−1…1) trong cửa sổ `scopeMs` kết thúc tại t; bảng cũ không có `scope` → rỗng.
function waveformColumns(ft: AudioFeatures, n: number): Float64Array   // Bao sóng cả bài chia `n` cột (biên độ tuyến tính 0..1 từ đỉnh mỗi khung), đệm theo bảng đặc trưng.
function meterLevels(p: SpectrumProps, audio: Derived['audio'], t: number):    // Đồng hồ: đỉnh, RMS (0..1 theo sàn/trần dB) tại t và đỉnh giữ trong ~1,5 s.
function styledPrims(props: SpectrumProps, W: number, H: number, audio: Derived['audio'], t: number, images?: Derived['images'], tag = false, tracks: readonly TrackIndex[] = []): Primitive[]   // `tag`: gắn thẻ phần tử `bar` (D-66) cho cột (Cột, Chấm, Dạng sóng, chấm đỉnh); Vùng/Đường/Dao động ký/Đồng hồ…
const spectrumRenderer
```

#### `packages/render-core/src/stems.ts`

Các hàng sóng (STEMS, T-108, nửa "nhiều nguồn"): mỗi track là một hàng, đường sóng dựng từ NỐT của track (không cần âm thanh).

```text
const STEM_LABELS
const STEM_COLOR_MODES
type StemLabels
interface StemsProps
const DEFAULT_STEMS
const STEM_IDLE_ALPHA   // Độ đục của hàng im khi tô theo màu track.
function stemAmplitudes(ti: TrackIndex, t0: number, dt: number, cols: number): Float64Array   // Biên độ thô của một track theo `cols` cột bắt đầu từ `t0`, mỗi cột `dt` giây: tổng (cường độ/127) × tỉ lệ nốt…
function stemNoise(row: number, tau: number): number   // Nhiễu thấp tần theo thời gian tuyệt đối `tau` (đơn vị bước nhiễu): nội suy mượt giữa hai giá trị băm, [0, 1).
function stemLabel(name: string, index: number, mode: StemLabels): string   // Nhãn của hàng: 3 chữ cái đầu in hoa (bỏ ký tự không phải chữ/số ở đầu), hoặc cả tên.
const stemsRenderer
```

#### `packages/render-core/src/style.ts`

Kiểu dáng nốt và bàn phím (SRS REQ-GRAPHICS-07). Dữ liệu thuần, tuần tự hoá được (sau này lưu vào Preset/Pack).

```text
type ColorMode
type GlowMode
type GlowSource
type GlowPanMode   // Cách đọc pan: 'lr' = trái yếu → phải mạnh; 'spread' = càng lệch khỏi giữa càng mạnh (giữa = yếu nhất).
const GLOW_SOURCES
interface NoteStyle
interface StyleConfig
interface KeyboardStyle
const KEYBOARD_SHAPES
type KeyboardShape
const KEYBOARD_SCALES
type KeyboardScale
const KEY_LABEL_MODES
type KeyLabelMode
const PLAYHEAD_STYLES   // ---- Vạch phát tuỳ chỉnh (T-58, REQ-GRAPHICS-16 phần 1.0) và lưới ô nhịp của Piano Roll.
type PlayheadStyle
const PLAYHEAD_HITS
type PlayheadHit
interface RollGrid   // Lưới ô nhịp trên Piano Roll: vạch đầu ô nhịp, vạch phách mờ, số ô nhịp nhỏ ở đầu mỗi ô. Mặc định tắt hết (vẽ …
const DEFAULT_ROLL_GRID
const DEFAULT_NOTE_STYLE
const DEFAULT_KEYBOARD_STYLE
const defaultStyleConfig = () =>
const STYLE_PRESETS   // Bộ kiểu dựng sẵn (người dùng chọn rồi chỉnh tiếp).
function sanitizeStyle(s: NoteStyle): NoteStyle   // Chuẩn hoá về miền hợp lệ (giá trị lạ từ UI/preset không làm sập vẽ).
const resolveNoteStyle = (cfg: StyleConfig | undefined, trackId: string) =>
function parseHex(c: string): [number, number, number]   // `#rrggbb` / `#rrggbbaa` → [r, g, b] (bỏ alpha; lấy alpha bằng `parseHexRgba`). Sai định dạng → trắng.
const toHex = (r: number, g: number, b: number) =>
function shade(c: string, k: number): string   // Trộn `c` về phía trắng (k>0) hoặc đen (k<0), |k| ≤ 1. Giữ alpha của `c`.
function noteColor(style: NoteStyle, trackColor: string, pitch: number, velocity: number, range?: readonly [number, number]): string   // Màu nốt theo chế độ màu. 'pitch': mỗi lớp cao độ (C..B) một sắc; 'velocity': nốt mạnh sáng hơn. Có dải màu (g…
function mixHex(a: string, b: string, k: number): string   // Trộn hai màu #rrggbb, k = 0 → a, 1 → b.
function scalePitchClasses(tonic: number, minor: boolean): Set<number>   // Tập lớp cao độ của thang trưởng / thứ tự nhiên trên nốt chủ `tonic` (0 = C).
type NoteState
const noteState = (start: number, end: number, t: number) =>   // Trạng thái nốt tại t. Biên: start = t là đang phát; end = t là đã phát.
function stateColor(style: NoteStyle, state: NoteState, fallback: string): string   // Màu theo trạng thái nếu đã đặt; không thì màu theo chế độ màu (hành vi cũ).
```

#### `packages/render-core/src/text.ts`

Chữ trong Render Core (TECHNICAL-DESIGN 5.7): đo bằng bảng FONT_METRICS (thuần, chạy ở Node), mẫu chữ, chia nhóm số.

```text
type Measure   // Hàm đo truyền vào layout (điều kiện 4): độ rộng của `text` tính bằng pt. Phông người dùng nạp thay hàm này bằ…
function fallbackEm(cp: number): number   // Độ rộng dự phòng (em) cho ký tự ngoài bảng: chữ CJK/emoji rộng 1 em, còn lại 0,6 em. Chỉ là ước lượng; bước v…
const measureText = (text, _font, size, weight) =>   // Đo bằng FONT_METRICS (Space Grotesk, chưa kerning). Họ phông khác dùng cùng bảng như ước lượng.
function fitText(text: string, maxWidth: number, font: string, size: number, weight: number, measure: Measure = measureText): string   // Cắt chữ cho vừa `maxWidth`, thêm "…" nếu cắt. Thuần theo `measure`.
function formatTemplate(template: string, values: Readonly<Record<string, string | number>>): string   // Thay `{tên}` bằng giá trị; chỗ giữ lạ được giữ nguyên chữ.
function unknownPlaceholders(template: string, known: readonly string[]): string[]   // Các tên chỗ giữ trong mẫu mà `known` không có (để cảnh báo khi đọc preset).
const pad = (n: number, width: number) =>   // Số nguyên không âm, đệm 0 đến `width` chữ số (số lớn hơn thì giữ đủ chữ số).
function groupDigits(parts: readonly number[], widths: readonly number[]): string   // Chia nhóm có số 0 đứng đầu: groupDigits([1, 35, 83], [3, 2, 3]) = "001 35 083".
const fixed = (v: number, d: number) =>   // Số thập phân với `d` chữ số, dấu chấm (chữ trong video không theo ngôn ngữ ứng dụng).
function clockMs(sec: number): string   // m:ss (phút không đệm 0).
```

#### `packages/render-core/src/textAnimator.ts`

Text animator cơ bản (T-35, ANIMATION-CATALOG §13, v1.0): áp hiệu ứng cho từng ký tự / từ / dòng của Ô chữ, lệch thời gian theo thứ tự

```text
type AnimUnit
type AnimOrder
type AnimEffect
type KaraokeSource   // Karaoke (v1.1): thời điểm tô từng phần tử theo khoảng hiển thị (chia đều), theo lời (âm tiết thứ k) hoặc theo…
type TextPathKind   // Chữ chạy theo đường (v1.1): không, elip nội tiếp khung, cung trên của khung, hoặc đường của một lớp Hình.
interface TextAnimator
const DEFAULT_TEXT_ANIMATOR
const ANIM_UNITS
const ANIM_ORDERS
const ANIM_EFFECTS
const KARAOKE_SOURCES
const TEXT_PATHS
const MAX_SCRAMBLE_CHARS   // Độ dài tối đa của bộ ký tự scramble.
const MAX_ANIM_ELEMENTS
function effectFrom(a: TextAnimator):    // Trạng thái "từ" của hiệu ứng (bộ dựng sẵn) và thời lượng thật (gõ chữ: bật ngay).
interface Element   // Phần tử của một dòng: đoạn chữ (giữ kiểu của từng đoạn) và đoạn đứng trước nó (để đo vị trí). `visible` = khô…
function splitLine(spans: readonly TextSpan[], unit: AnimUnit): Element[]   // Cắt một dòng (đã thay chỗ giữ) thành phần tử theo đơn vị. Ký tự theo cụm NFC (dấu tiếng Việt không rời chữ); …
function ranks(n: number, order: AnimOrder, seed: number): number[]   // Thứ tự xuất hiện của n phần tử (rank[i] = lượt của phần tử i). Ngẫu nhiên: hoán vị tất định theo `seed`.
function elementProgress(tt: number, rank: number, duration: number, stagger: number, ease: string): number   // Tiến độ (0..1, đã easing) của phần tử có lượt `rank` tại thời điểm tương đối `tt` (giây từ lúc bắt đầu hiệu ứ…
function countUpText(s: string, k: number): string   // Đếm số: mọi số trong chuỗi (có thể có phần thập phân) nhân với k, giữ số chữ số thập phân.
function transformText(prims: Primitive[], cx: number, cy: number, dx: number, dy: number, s: number, alpha: number, color: string, mix: number, rot = 0): void   // Biến đổi các primitive chữ của một phần tử: tỉ lệ quanh (cx, cy), dời (dx, dy), nhân độ đục, pha màu về `colo…
function scrambleText(s: string, chars: readonly string[], seed: number, element: number, frame: number): string   // Scramble: thay mỗi cụm không phải khoảng trắng bằng một ký tự của bộ `chars`, chọn bằng băm của (seed, phần t…
function karaokeTimes(src: KaraokeSource, n: number, t0: number, end: number, cues: readonly number[]): number[]   // Karaoke: thời điểm (giây, tuyệt đối) phần tử có lượt r bắt đầu được tô. 'range': chia đều [t0, end); 'lyrics'…
function karaokeProgress(t: number, at: number, duration: number, ease: string): number   // Tiến độ tô (0..1, đã easing) của phần tử bắt đầu tô lúc `at`; thời lượng 0 = đổi ngay.
interface TextPath   // Đường cho chữ chạy theo: độ dài và điểm + góc tiếp tuyến (radian) tại quãng đường s (đường kín: vòng lại; đườ…
function polylinePath(pts: readonly number[], closed: boolean): TextPath | null   // Đường gấp khúc [x0, y0, x1, y1, …] → TextPath; dưới 2 điểm hoặc độ dài 0 → null.
function ellipsePts(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, segs = 192): number[]   // Điểm của cung elip tâm (cx, cy), bán kính (rx, ry), từ góc a0 tới a1 (độ, 0 = đỉnh, theo chiều kim đồng hồ).
function textPathOf(kind: TextPathKind, W: number, H: number, inset: number, layer?: { pts: readonly number[]; closed: boolean } | null): TextPath | null   // Đường của Ô chữ (toạ độ widget W × H). 'circle': elip nội tiếp khung, lùi vào `inset` để chữ nằm trong khung,…
```

#### `packages/render-core/src/thumbnail.ts`

Ảnh thu nhỏ cho cột "Video styles" (T-69): vẽ một khung nhỏ của dự án đang mở tại một mốc cố định, dùng chung renderFrame.

```text
const THUMBNAIL_FRACTION   // Mốc vẽ ảnh thu nhỏ: 40% thời lượng, làm tròn mili giây (giữa bài thường đã có nhiều nốt).
const thumbnailTime = (duration: number) =>
function renderThumbnail(scene: SceneDocument, derived: Derived, ast: UnifiedProjectAST, target: Omit<RenderTarget, 'width' | 'height'>, widthPx: number):    // Vẽ ảnh thu nhỏ bề rộng `widthPx` điểm ảnh; cao theo tỉ lệ khung của scene.
const thumbnailKey = (styleId: string, projectKey: string, width: number) =>   // Khoá bộ đệm: đổi phong cách, dự án hoặc kích thước thì vẽ lại. `projectKey` do nơi gọi tính (tên tệp, thời lư…
function createThumbnailCache<T>(max = 48)   // Bộ đệm có trần (bỏ mục cũ nhất). Không chứa trạng thái vẽ, chỉ chứa kết quả đã có.
```

#### `packages/render-core/src/types.ts`

Kiểu tối thiểu của UnifiedProjectAST mà Render Core cần (khớp docs/product/SRS.md, mục ProjectTrack/ASTNote).

```text
interface ASTNote   // Kiểu tối thiểu của UnifiedProjectAST mà Render Core cần (khớp docs/product/SRS.md, mục ProjectTrack/ASTNote).
interface LanePoint
interface AutomationLane   // REQ-AST-02: lane tuỳ ý (send, tham số plugin, MIDI CC…). Parser sinh volume/pan/mute (Reaper, FL) và MIDI CC …
interface ProjectTrack
interface TempoPoint
interface UnifiedProjectAST
```

#### `packages/render-core/src/typography.ts`

T-72 (SRS REQ-GRAPHICS-18, D-58): kiểu chữ cho mọi chữ trong video. Thuần, không DOM: đo bằng `Measure` (bảng FONT_METRICS),

```text
type Align   // ───────────────────────────── mô hình ─────────────────────────────
type TextCase
type TextScript
type TextOverflow
interface GradientStop
interface TextGradient   // Gradient trải trên hộp của cả dòng chữ. `angle` (độ): 0 = trái → phải, 90 = trên → dưới. Radial: tâm hộp, bán…
interface TextStroke   // Viền chữ. `outside`: chỉ nửa ngoài nét (vẽ dày gấp đôi dưới phần tô). Nằm trong nét: 1.1 (cùng nhiều lớp viền…
interface TextShadow   // Đổ bóng: `angle` là hướng bóng đổ (độ, 0 = sang phải, 90 = xuống dưới), `distance`/`blur` theo pt. Khoảng các…
interface TextBackground   // Hộp nền sau từng dòng chữ (đọc rõ trên nền phức tạp).
interface TextStyle   // Đầy đủ thuộc tính chữ của phân kỳ 1.0 (REQ-GRAPHICS-18). Đơn vị: pt theo khung thiết kế.
interface NamedTextStyle
type TextStyleSet
type TextRef   // Ghi đè của một chữ: `styleId` chọn kiểu trong bộ; thuộc tính nào có mặt thì thay thuộc tính đó (đối tượng con…
interface TextSpan   // Một đoạn chữ trong dòng; `style` ghi đè lên kiểu của cả dòng (định dạng từng đoạn).
const NO_STROKE
const NO_SHADOW
const NO_BACKGROUND
const TEXT_DEFAULT_FONT   // Phông của kiểu gốc = `DEFAULT_FONT` trong fonts.ts (không import để tránh vòng fonts ↔ typography khi khởi tạ…
const BUNDLED_TEXT_FAMILIES   // Họ phông vẽ được mà không cần người dùng nạp (= họ trong BUNDLED_FONTS; test so hai danh sách). Phông người d…
const usableFont = (font: string, available: ReadonlySet<string> | readonly string[] = BUNDLED_TEXT_FAMILIES) =>   // Phông thật dùng để vẽ: họ không có sẵn thì dùng phông mặc định (đã báo WARN_PRESET_FONT_MISSING khi mở preset…
const BASE_TEXT_STYLE   // Kiểu gốc: mọi thuộc tính nâng cao ở trạng thái "không có hiệu ứng".
const DEFAULT_TEXT_STYLES   // Bộ kiểu dựng sẵn (mặc định của mọi preset; preset thêm/sửa kiểu trong `scene.textStyles`). Giá trị trùng mặc …
function cloneStyle<T extends TextStyle>(s: T): T
function applyOverride(base: TextStyle, o: TextRef | undefined): TextStyle   // Gộp ghi đè lên kiểu (không sửa đầu vào).
function resolveTextStyle(ref: TextRef | undefined, set: TextStyleSet = DEFAULT_TEXT_STYLES, fallbackId = 'body'): TextStyle   // Kiểu thật của một chữ: kiểu `ref.styleId` (vắng hoặc không có trong bộ → `fallbackId`) + ghi đè của chữ.
const overriddenKeys = (ref: TextRef | undefined) =>   // Thuộc tính chữ đang ghi đè (không tính `styleId`). Dùng cho chấm "đã sửa" và nút ↺ (REQ-UI-15).
function resetOverride(ref: TextRef | undefined, key?: keyof TextRef): TextRef   // Bỏ ghi đè của một thuộc tính (↺ về kiểu dựng sẵn); không đối số `key` thì bỏ hết, chỉ giữ `styleId`.
function saveAsTextStyle(set: TextStyleSet, ref: TextRef | undefined, fallbackId: string, id: string, name: string):    // "Lưu thành kiểu mới": kiểu thật hiện tại của chữ thành kiểu `id` trong bộ; chữ trỏ về kiểu đó, hết ghi đè.
function updateTextStyleFromRef(set: TextStyleSet, ref: TextRef | undefined, fallbackId: string):    // "Cập nhật kiểu": đẩy ghi đè của chữ vào kiểu nó đang dùng (mọi chữ dùng kiểu đó đổi theo); chữ hết ghi đè.
const TEXT_METRICS   // Tỉ lệ so với cỡ chữ: phần trên/dưới baseline của hộp chữ (nền chữ, gradient), vị trí gạch chân/gạch ngang.
interface PlacedRun   // Một run đã đặt: cùng kiểu, vị trí tính bằng pt. `dx` so với mép trái dòng; `xs` (nếu có) là vị trí từng cụm k…
interface RichText   // Phần vẽ riêng của chữ "giàu": mọi thứ bước vẽ cần, không phải đo lại.
function clusters(s: string): string[]   // Tách cụm ký tự (ký tự gốc + dấu kết hợp) sau khi chuẩn hoá NFC, để vẽ từng cụm mà dấu tiếng Việt không rời ch…
function typesetLine(spans: readonly { text: string; st: TextStyle }[], measure: Measure, factor = 1):    // Dàn một dòng (không cắt). `factor` nhân mọi cỡ chữ (tự thu nhỏ). Trả run đặt từ x = 0 và bề rộng dòng (không …
function fitLine(sp: Resolved, base: TextStyle, maxWidth: number, measure: Measure):    // Dàn một dòng vừa `maxWidth` theo `overflow` của kiểu dòng. null = không còn gì để vẽ.
function textPrims(content: string | readonly TextSpan[], style: TextStyle, x: number, y: number, align: Align, maxWidth: number, measure: Measure, alpha = 1, set: TextStyleSet = DEFAULT_TEXT_STYLES, fonts?: ReadonlySet<string>):    // Chữ → primitive. `spans` là các đoạn (một chuỗi = một đoạn), `ref` là kiểu của cả chữ, `fallbackId` kiểu mặc …
function textWidth(content: string | readonly TextSpan[], style: TextStyle, measure: Measure, set: TextStyleSet = DEFAULT_TEXT_STYLES, fonts?: ReadonlySet<string>): number   // Bề rộng chữ khi dàn trên một dòng không cắt (để đặt các phần cạnh nhau).
function templateSpans(template: string, values: Readonly<Record<string, PV>>, valueStyle?: TextRef): TextSpan[]   // Mẫu chữ → các đoạn: chữ cố định theo kiểu dòng, giá trị của chỗ giữ theo `valueStyle` (vắng/rỗng = cùng kiểu)…
```

#### `packages/render-core/src/vectorscope.ts`

Widget Vectorscope / goniometer (T-105, 0.15.0): mỗi mẫu (L, R) của bảng `scopeL`/`scopeR` (audioFeatures.ts) thành một điểm

```text
type VectorscopeStyle
const VECTORSCOPE_STYLES
interface VectorscopeProps
const DEFAULT_VECTORSCOPE
function vectorscopePoints(p: Pick<VectorscopeProps, 'trailMs' | 'gain'>, audio: Derived['audio'], t: number, side: number): Float64Array   // Các điểm (x, y) theo pt trong khung vuông cạnh `side`, tâm (0, 0), từ CŨ tới MỚI. Rỗng khi chưa có âm thanh ở…
function stereoAt(audio: Derived['audio'], t: number, sec = 0.4):    // Số đo stereo trong cửa sổ `sec` (mặc định 400 ms) kết thúc tại t: tương quan L/R (−1…1; 1 = mono, −1 = ngược …
function vectorscopePrims(p: VectorscopeProps, W: number, H: number, audio: Derived['audio'], t: number): Primitive[]
const vectorscopeRenderer
```

#### `packages/render-core/src/visibility.ts`

Khoảng hiển thị theo thời gian của widget và phase của bài (T-81, SRS REQ-GRAPHICS-14). Hàm thuần, không phụ thuộc DOM/AST.

```text
interface TimeRange   // Một khoảng hiện: từ `from` tới `to` (giây); `to = null` = tới hết bài.
interface WidgetVisibility   // Danh sách khoảng hiện + thời gian hiện dần/ẩn dần. Vắng ở widget = hiện suốt bài. Danh sách rỗng = không bao …
interface Phase   // Một phase của bài: bắt đầu tại `start` giây, kéo dài tới phase kế (phase cuối: tới hết bài).
const MAX_RANGES
const MAX_PHASES
const MAX_PHASE_NAME
const MAX_FADE
function visibilityAlpha(v: WidgetVisibility | undefined, t: number, duration: number): number   // Độ đục (0..1) của widget tại `t`: lớn nhất trong các khoảng. Trong khoảng [from, to]: hiện dần trong `fadeIn`…
function phaseIndexAt(phases: readonly Phase[] | undefined, t: number): number   // Phase đang diễn ra tại `t`: chỉ số trong danh sách đã sắp theo `start`, hoặc −1 khi chưa tới phase đầu.
interface PhaseInfo
function phaseInfoAt(phases: readonly Phase[] | undefined, t: number, duration: number): PhaseInfo
```

#### `packages/render-core/src/widgetMotion.ts`

Chuyển động cấp widget (T-34 phần v1.0, CUSTOMIZATION §3): MỌI loại widget có thể có hiệu ứng vào, hiệu ứng ra và một chuyển động lặp theo nhịp.

```text
type RevealKind   // Kiểu lộ bằng mặt nạ (T-34d, §7): wipe theo hướng, kim đồng hồ, mở từ tâm.
interface WidgetReveal   // Phần đang lộ của widget: `p` 0 (chưa thấy) … 1 (thấy hết). Chỉ có mặt khi `p < 1`.
interface WidgetFx
const NEUTRAL_WFX
const WIDGET_EFFECTS   // Hiệu ứng vào/ra: giá trị ở ĐIỂM ẨN (đầu hiệu ứng vào, cuối hiệu ứng ra), nội suy về trung tính.
const WIDGET_REVEALS   // Hiệu ứng vào/ra là kiểu lộ bằng mặt nạ; vào: `p = easing(x)`, ra: `p = 1 − easing(x)`.
const WIDGET_SHAPES   // Đường đi riêng của một số hiệu ứng vào/ra: thay easing của người dùng (nảy, vọt quá rồi về, lò xo, lấy đà). V…
const WIDGET_EFFECT_NAMES
const LOOP_EFFECT_NAMES   // Chuyển động lặp. `amount` 0..1 là biên độ (nhân với cỡ riêng của từng hiệu ứng).
type LoopEffect
interface MotionPhase
interface MotionLoop
interface WidgetMotion
const DEFAULT_PHASE
const DEFAULT_LOOP
const hasMotion = (m: WidgetMotion | undefined) =>
function activeRange(v: WidgetVisibility | undefined, t: number, duration: number):    // Khoảng đang hiển thị chứa t: [bắt đầu, kết thúc). Không có `visibility` thì cả bài. Ngoài mọi khoảng → null.
function loopPhase(l: MotionLoop, t: number, tempoMap: readonly TempoPoint[]): number   // Pha của chuyển động lặp, 0 ≤ φ < 1. BEATS theo tempo thật của bài (đổi tempo thì vẫn khớp nhịp).
function widgetFxAt(m: WidgetMotion, range: { from: number; to: number } | null, t: number, tempoMap: readonly TempoPoint[]): WidgetFx   // Biến đổi của widget tại t. `range` = khoảng hiển thị đang chứa t (activeRange).
```

#### `packages/render-core/src/widgetPreview.ts`

Ảnh xem trước cho TỪNG loại widget (T-31): vẽ một widget với dữ liệu mẫu tất định tại một mốc đại diện, dùng chung renderFrame (thấy gì ở ảnh thì khung video ra thế đó).

```text
const PREVIEW_SAMPLE_SECONDS   // Thời lượng bài mẫu (giây) và mốc vẽ ảnh xem trước (40% như ảnh thu nhỏ của phong cách).
const WIDGET_PREVIEW_TIME
const PREVIEW_ASPECT   // Khung hình của mọi ảnh xem trước: 16:9, nền tối của khung mặc định.
type PreviewTone   // Nền của ảnh xem trước: tối (nền khung mặc định) hoặc sáng (nền giấy của phong cách Paper). Mực mặc định của m…
const PREVIEW_BACKGROUND
const LIGHT_PREVIEW_TYPES   // Loại widget có mực mặc định tối: vẽ trên nền sáng. Danh sách đo bằng cách vẽ cả hai nền và chọn nền cho nhiều…
const previewTone = (type: WidgetType) =>
function previewSampleAst(): UnifiedProjectAST   // AST tổng hợp nhỏ, tất định: 120 BPM 4/4, 16 s. Track 1 chơi hợp âm (C, Am, F, G mỗi hợp âm 2 s, tức 1 ô nhịp)…
function previewSampleAudio(): DerivedAudio   // Bảng đặc trưng âm thanh GIẢ (tất định) cho widget phổ, Vectorscope, độ ồn: chỉ để ảnh xem trước có hình, KHÔN…
const PREVIEW_LAYOUT   // Cỡ widget riêng cho ảnh xem trước (đơn vị thiết kế), thay cỡ mặc định khi thêm. Bản nhạc mặc định rất bẹt (80…
function widgetPreviewScene(type: WidgetType, tone: PreviewTone = previewTone(type)): SceneDocument   // Scene chỉ có một widget `type` (thuộc tính mặc định), đặt giữa khung 16:9 vừa đủ chứa nó kèm lề; cỡ thiết kế …
const widgetPreviewSize = (widthPx: number) =>   // Cỡ điểm ảnh của ảnh xem trước bề rộng `widthPx` (tỉ lệ 16:9).
function previewDerived(scene: SceneDocument, ast: UnifiedProjectAST): Derived   // Derived cho một scene và AST mẫu (độ sáng mặc định, phông coi như đã nạp: nơi gọi tự bảo đảm).
function drawImageIconPreview(ctx: RenderCtx, width: number, height: number): void   // Biểu tượng khung ảnh mẫu (widget Ảnh chưa có ảnh nào để vẽ): khung bo, mặt trời và hai ngọn núi. Thuần, theo …
function renderWidgetPreview(type: WidgetType, target: Omit<RenderTarget, 'width' | 'height'>, widthPx: number, ast: UnifiedProjectAST = previewSampleAst(), extra: Partial<Derived> = {}):    // Vẽ ảnh xem trước của loại widget `type` vào `target.ctx` (cỡ `widthPx` × 16:9). Không bộ đệm: nơi gọi giữ the…
const widgetPreviewKey = (type: WidgetType, widthPx: number) =>   // Khoá bộ đệm theo loại và bề rộng.
function averageHash(rgba: ArrayLike<number>, width: number, height: number): string   // Băm trung bình 64 bit của ảnh RGBA: thu về lưới 8×8 (trung bình độ sáng mỗi ô), mỗi ô ≥ trung bình toàn ảnh l…
function hashDistance(a: string, b: string): number   // Khoảng cách Hamming giữa hai băm 16 hex (0 = giống hệt, 64 = đối nhau). Băm sai dạng → 64.
const PREVIEW_NEAR_DUPLICATE   // Hai ảnh xem trước coi là "gần trùng" khi khoảng cách băm không quá ngưỡng này (trên 64 bit).
```

### packages/rpp — @dawviz/parser-rpp: Reaper .rpp

#### `packages/rpp/src/index.js`

Cổng vào của @dawviz/parser-rpp: parseRpp, inspectRpp, listExternalMidi, externalMidiKey.

```text
re-export { parseRpp, parseRppText, parseRppTree, inspectRpp, listExternalMidi, externalMidiKey, tokenize } from './rpp.js'
```

#### `packages/rpp/src/rpp.js`

Cockos Reaper (.rpp). REQ-PARSER-02. Đã kiểm bằng 3 dự án thật (MIDI nhúng, nhiều take/loop/pooled, và một dự án tham chiếu .mid ngoài) + 5 template.

```text
const tokenize = (line) =>
function parseRppTree(text, limits)   // Cây khối: { name, args, lines:[raw], kids:[{...,after}] } — `after` = số dòng thuộc tính đứng trước khối (giữ…
function externalMidiKey(n)   // Khoá so tên file .mid ngoài: bỏ thư mục, không phân biệt hoa/thường, khoảng trắng ≡ gạch dưới (tên hay bị đổi…
async function parseRpp(buffer, options = {})
async function parseRppText(text, options = {})
function listExternalMidi(input, options = {})   // Danh sách file .mid ngoài mà dự án tham chiếu (tên file, không trùng). Dùng để giao diện chỉ hiện ô nạp .mid …
function inspectRpp(input, options = {})   // Soi cấu trúc .rpp mà KHÔNG cần có nốt (khác parseRpp vốn ném ERR_NO_NOTES nếu dự án không có MIDI). Dùng để k…
```

### apps/web — ứng dụng React (Vite, Tailwind, Framer Motion)

#### `apps/web/src/App.tsx`

Thành phần gốc (T-70, UI-DIRECTION 5.3 cấu trúc D + A + E): thanh trên hai hàng, ba thẻ Preview / Editor / Settings.

```text
function App()
```

#### `apps/web/src/components/AnimationInspector.tsx`

Animation Inspector (UI-DIRECTION 5.3, DESIGN.md "Animation Inspector"): mục đầu của cột Thiết lập khi Timeline đang chọn keyframe

```text
interface ExprEnv   // Dữ liệu cho trình soạn biểu thức (T-29) mà chỉ Editor có: lớp gọi được, kiểm vòng `layer.*`, lấy mẫu để Bake.
interface AnimationInspectorProps
function hasInspectorTarget(widget: WidgetSpec, sel: KeySel): boolean   // Có gì để hiện không (để cột Thiết lập biết có đánh số thêm một mục hay không).
function AnimationInspector({ n, widget, sel, tempoMap, locked, getTime, onAnimate, onAnimateMany, onSel, gesture, lanes = [], exprEnv }: AnimationInspectorProps)
```

#### `apps/web/src/components/AspectSwitch.tsx`

Bộ chọn tỉ lệ khung ở đầu sân khấu (REQ-GRAPHICS-04): 9:16 / 1:1 / 16:9. Mỗi phong cách video giữ tỉ lệ riêng vì tỉ lệ nằm trong scene của nó.

```text
function AspectSwitch({ value, onChange, disabled, compact = false }: { value: string; onChange(aspect: string): void; disabled?: boolean; /** Chỗ hẹp: chỉ hiện tỉ lệ đang chọn, rê chuột/focus/bấm thì bung (CompactGroup). */ compact?: boolean })
function frameInfo(i18n: ReturnType<typeof useI18n>['i18n'], w: number, h: number, aspect: string): string   // Dòng thông số của khung: "1,080 × 1,920"; tỉ lệ chỉ ghi thêm khi không phải ba tỉ lệ dựng sẵn (đã có trên bộ …
```

#### `apps/web/src/components/AudioPanel.tsx`

Âm thanh trong mục 01 Bài (T-08, TECHNICAL-DESIGN §6.2.3, D-53). Cơ bản: chỉ nạp tệp + tên tệp; offset ở "Thêm tuỳ chọn".

```text
interface AudioInfo
function offsetSummary(i18n: { t(k: string, p?: Record<string, unknown>): string; number(n: number, o?: Intl.NumberFormatOptions): string }, ms: number):    // Dòng giải thích offset bằng lời (locales web.audio.offset.*).
function AudioPanel({ audio, busy, offsetMs, showOffset, onLoad, onRemove, onOffset }: { audio: AudioInfo | null; busy: boolean; offsetMs: number; showOffset: boolean; onLoad(file: File): void; onRemove(): void; onOffset(ms: number): void; })
```

#### `apps/web/src/components/BackgroundSection.tsx`

Mục "Ảnh nền" của bảng Thuộc tính khi không chọn widget (T-21): nạp/bỏ ảnh của phiên và cách đặt. Ảnh không nằm trong preset.

```text
interface BackgroundState
function BackgroundSection({ n, state, spec, onPick, onRemove, onSpec }: { n: number; state: BackgroundState; spec: BackgroundImageSpec | undefined; onPick(f: File): void; onRemove(): void; onSpec(p: Partial<BackgroundImageSpec>): void })
```

#### `apps/web/src/components/Barcode.tsx`

Mã vạch nốt (D-82/D-84, UI-DIRECTION 8.5 và 8.7 mục 2): canvas 2D, vạch dọc 1 px CSS, một Path2D cho cả lớp tĩnh.

```text
interface BarcodeProps
function Barcode({ ast, trackId, shown, shownKey, played, height = 16, dim = false, sine = false, envelope, pitch = 2, range, className }: BarcodeProps)
function PlayingBarcode({ playback, ...rest }: Omit<BarcodeProps, 'played'> & { playback: Playback })   // Mã vạch nối với kho phát: chỉ component này vẽ lại mỗi khung (chọn `t / duration`, T-70).
```

#### `apps/web/src/components/CameraSection.tsx`

Mục "Camera" của bảng Thuộc tính khi không chọn widget (T-34c): phóng, dời, xoay cả khung; trôi từ đầu đến cuối (Ken Burns); rung theo nhịp.

```text
function CameraSection({ n, cam, onChange }: { n: number; cam: CameraSpec | undefined; onChange(c: CameraSpec | null, key?: string): void })
```

#### `apps/web/src/components/CloneSection.tsx`

Mục "Nhân bản và vệt" của một lớp (D-81 phần B, T-164, lược đồ 0.17.0; chỉ ở Nâng cao): nhân bản cả lớp theo lưới, vòng hoặc hàng, lệch thời gian

```text
function CloneSection({ n, widget, isMatte, disabled, onClone, onEcho, onAnimate }: { n: number; widget: WidgetSpec; isMatte?: boolean; disabled?: boolean; onClone(v: WidgetClone | null, key?: string): void; onEcho(v: WidgetEcho | null, key?: string): void; /** Gắn nhạc nhanh cho một ô (`clone.*`/`echo.*`); thiếu thì không có nút ♪. */ onAnimate?(path: string, anim: Animation | null): void; })
```

#### `apps/web/src/components/ColorField.tsx`

Bộ chọn màu dùng chung (T-49, REQ-UI-11): thay mọi <input type="color">. Ô mở một bảng nổi gồm vùng độ bão hoà/độ sáng, thanh sắc màu,

```text
function rememberColor(c: string): void   // Ghi một màu vào danh sách gần đây (bảng màu cũng dùng khi áp).
function ColorChip({ color, className = 'h-3.5 w-3.5 rounded-sm' }: { color: string; className?: string })   // Ô màu nhìn thấy: màu phủ trên nền ô cờ (thấy được alpha).
interface ColorFieldProps
function ColorField({ label, value, onChange, alpha = true, disabled, variant = 'field', title, testId, className = '' }: ColorFieldProps)
```

#### `apps/web/src/components/CompactGroup.tsx`

Nhóm điều khiển thu gọn khi chỗ hẹp: chỉ hiện mục đang chọn (nút tóm tắt); rê chuột, focus bàn phím hoặc bấm thì bung thành bảng nổi đè lên trên (không đẩy bố cục).

```text
function CompactGroup({ compact, label, summary, summaryText, children, testId }: { compact: boolean; label: string; summary: ReactNode; /** Chữ của `summary` khi có (để tên truy cập chứa chữ đang hiện, WCAG 2.5.3). */ summaryText?: string; children: ReactNode; testId?: string })
```

#### `apps/web/src/components/ConfirmDialog.tsx`

Hộp thoại xác nhận dùng chung (T-120): thay cho window.confirm của trình duyệt (xấu, không theo theme, không dịch được). Chỉ dùng khi thao tác

```text
function ConfirmDialog({ title, message, confirmLabel, cancelLabel, onConfirm, onCancel, testId = 'confirm-dialog' }: Props)
```

#### `apps/web/src/components/DeviceLatency.tsx`

Thẻ Cài đặt, mục "Độ trễ thiết bị" (T-82): hồ sơ thiết bị có tên, bài đo gõ theo nhịp, nhập/xuất tệp.

```text
function DeviceLatency({ prefs, onChange, makeCalibration = () => createCalibration(browserDeps) }: { prefs: DevicePrefs; onChange(p: DevicePrefs): void; makeCalibration?(): Calibration })
```

#### `apps/web/src/components/DeviceNotice.tsx`

Thẻ vàng báo thiết bị chưa được hỗ trợ (điện thoại, máy tính bảng). Nổi ở đầu màn hình, đóng được; đóng rồi thì không hiện lại trong phiên làm việc này.

```text
function DeviceNotice({ show }: { show?: boolean })
```

#### `apps/web/src/components/DiscreteValue.tsx`

Ô giá trị của thuộc tính animate theo bậc (T-22: bật/tắt, lựa chọn, chữ): dùng chung cho cây Timeline và mục Keyframe.

```text
function DiscreteValue({ f, value, label, disabled, compact, onChange }: { f: AnimField; value: KeyValue; label: string; disabled?: boolean; compact?: boolean; onChange(v: KeyValue): void })
```

#### `apps/web/src/components/DrawLayer.tsx`

Bút/Cọ trên sân khấu (T-135, D-74, WIDGET-REVAMP §4.2): thanh công cụ Chọn · Bút · Cọ · Chữ nhật · Elip, lớp vẽ phủ trên khung khi đang dùng công cụ vẽ,

```text
type DrawTool
const DRAW_TOOLS
const TOOL_KEYS   // Phím tắt của từng công cụ (khi tiêu điểm ở thẻ Chỉnh sửa và không gõ chữ).
interface DrawOpts   // Mặc định cho lớp mới của thanh công cụ: màu nét, màu tô (alpha 0 = không tô), độ dày nét (pt).
const DEFAULT_DRAW_OPTS
const lookOf = (o: DrawOpts) =>
function DrawToolbar({ tool, onTool, opts, onOpts, canNewLayer, onNewLayer, compact = false }: { /** Chỗ hẹp: chỉ hiện công cụ đang chọn, rê chuột/focus/bấm thì bung (CompactGroup). */ compact?: boolean; tool: DrawTool; onTool(t: DrawTool): void; opts: DrawOpts; onOpts(o: DrawOpts): void; /** Đang chọn một lớp Hình mà nét mới sẽ được thêm vào: hiện nút Lớp mới (bỏ chọn để nét sau tạo lớp riêng). */ canNewLayer: boolean; onNewLayer(): void; })
function DrawLayer({ scene, cssWidth, tool, opts, target, editing, onCreate, onUpdate, onExitEdit, onShapeDone }: LayerProps)
```

#### `apps/web/src/components/EaseGraph.tsx`

Đồ thị đường cong của Animation Inspector (DESIGN.md "Animation Inspector"): trục ngang là thời gian của đoạn (0 → 1), trục dọc là tiến độ

```text
function EaseGraph({ ease, mixed, disabled, onChange, onBegin, onEnd }: { ease: EaseSpec | undefined; /** Nhiều keyframe đang chọn có đường cong khác nhau: vẽ mờ, kéo tay nắm sẽ áp cho tất cả. */ mixed?: boolean; disabled?: boolean; onChange(b: Bezier): void; onBegin(): void; onEnd(): void; })
```

#### `apps/web/src/components/EaseSelect.tsx`

Ô chọn đường cong của Animation Inspector (T-33, DESIGN.md "Animation Inspector"): như Select nhưng mỗi mục có hình thu nhỏ 24 px cạnh tên,

```text
function EaseSelect
```

#### `apps/web/src/components/EaseThumb.tsx`

Hình thu nhỏ 24 px của một easing (đường cong thật theo hàm Render Core, màu chữ, không màu nhấn): dùng ở Thư viện easing của Graph Editor

```text
function EaseThumb({ ease }: { ease: EaseSpec | undefined })
```

#### `apps/web/src/components/Editor.tsx`

Thẻ Editor (T-68, UI-DIRECTION 5.3 mục 3, SRS 5.3 Edit Mode): bố cục widget trên khung video.

```text
interface EditorActions
function useWidgetNames(widgets: readonly WidgetSpec[]): (id: string) => string   // Tên hiển thị của widget: tên loại theo ngôn ngữ, đánh số khi có nhiều widget cùng loại.
function Editor({ proof = true, holdStage = true, holdStageTimeline = false, styleName, scene, root, compPath, onCompPath, onSelectionChange, selectionReset = 0, selectRequest, onDropPreset, onDropStyleAt, flatFull, derived: derived0, ast, playback, fonts, exprOff, advanced, actions, transport, bigTransport, belowStage, left, idleSections, above, emptyState, preview, timelineRequest, active, widgetSections, layoutRef, background, trackLocks, onLockTrack, trackEdit }: Props)
function AddMenu({ onAdd, onText, onPsd }: { onAdd(type: WidgetType): void; onText(): void; onPsd(f: File): void })
```

#### `apps/web/src/components/EditorOverlay.tsx`

Lớp tương tác của Editor (T-68, SRS 5.3 Edit Mode, REQ-GRAPHICS-02/03): khung chọn, 8 tay nắm co giãn, tay nắm xoay,

```text
function EditorOverlay({ scene, cssWidth, selected, locked, onSelect, onLayouts, name, advanced, onEditPoints, onLayerMenu }: Props)
```

#### `apps/web/src/components/EffectsSection.tsx`

Mục "Hiệu ứng" của một widget (T-34a): bộ lọc màu và làm mờ cả lớp, tối góc, loé sáng theo nhịp, phản chiếu (0.15.0). Giá trị tĩnh; muốn đổi theo thời gian hoặc theo nhạc

```text
function EffectsSection({ n, value, disabled, supported = canvasFilterSupported(), onChange }: { n: number; value: WidgetEffects | undefined; disabled?: boolean; supported?: boolean; onChange(v: WidgetEffects | null, key?: string): void })
```

#### `apps/web/src/components/ExportDialog.tsx`

Hộp thoại Xuất video (T-09, REQ-EXPORT-00/05/06). Chọn cỡ/FPS/chất lượng → tóm tắt pre-flight (kích thước thực, dung lượng,

```text
const browserProbe   // Dò hỗ trợ thật của trình duyệt; không có WebCodecs thì mọi cấu hình đều "không hỗ trợ".
interface AutoExport   // Xuất do agent điều khiển (`?agent=1`, lib/agentApi.ts): cấu hình đặt sẵn, tự bắt đầu khi đã dò xong bộ mã hoá…
function ExportDialog({ scene, ast, derived, audio, offsetMs, projectSec, fileName, advanced = false, styleId, styleName, onClose, auto, layerName }: { /** Tên hiển thị của lớp (như cột lớp ở Timeline); vắng thì tên riêng hoặc loại widget. */ layerName?(id: string): string; styleId?: string; styleName?: string; scene: SceneDocument; ast: UnifiedProjectAST; derived: Derived; audio: AudioAsset | null; offsetMs: number; projectSec: number; fileName: string; advanced?: boolean; onClose(): void; auto?: AutoExport; })
```

#### `apps/web/src/components/ExprEditor.tsx`

Trình soạn biểu thức (T-29, EXPRESSIONS §3, DESIGN.md "Trình soạn biểu thức"): ô nhiều dòng có tô cú pháp (lớp <pre> nằm dưới textarea trong suốt,

```text
interface ExprEditorProps
function ExprEditor({ f, source, name, disabled, layers = [], cycle, keyCount = 0, onChange }: ExprEditorProps)
function BakePanel({ disabled, reason, onBake }: { disabled: boolean; reason?: string; onBake(o: BakeOptions): void })   // Khối "Chuyển thành keyframe" (Bake) dưới các ô biểu thức của một dòng.
```

#### `apps/web/src/components/FileDrop.tsx`

Khung thả/chọn tệp dự án (kèm .mid ngoài); hiệu ứng Framer Motion.

```text
interface Picked
function FileDrop({ onPick, busy, compact = false, slim = false, onSample, proof = true }: { onPick(p: Picked): void; busy: boolean; compact?: boolean; slim?: boolean; onSample?(): void; proof?: boolean })   // `compact`: nút nhỏ ở thanh trên. `slim`: ô thả thu gọn một dòng, dùng khi bảng thiếu .mid đang hiện (hành độn…
```

#### `apps/web/src/components/FrameSizeFields.tsx`

Cỡ khung kiểu After Effects (Composition Settings): Cỡ dựng sẵn, Rộng/Cao, Khoá tỉ lệ, Đổi ngang/dọc, tỉ lệ rút gọn.

```text
function FrameSizeFields({ width, height, onSize }: { width: number; height: number; onSize(w: number, h: number): void })
```

#### `apps/web/src/components/GraphEditor.tsx`

Graph Editor cơ bản (T-33, ANIMATION-CATALOG §3, DESIGN.md "Graph Editor"): chế độ "Đồ thị" của panel Timeline. Vẽ đường cong của dòng đang chọn

```text
interface GraphEditorProps
function GraphEditor({ widget, tempoMap, duration, playback, locked, sel, onSel, onAnimateMany, gesture, sample }: GraphEditorProps)
```

#### `apps/web/src/components/HistoryMenu.tsx`

Cụm Hoàn tác / Làm lại và nút riêng "Lịch sử chỉnh sửa" (đồng hồ quay ngược, bên phải cả cụm) mở danh sách lịch sử thả xuống (T-07 bước 2b, SRS REQ-UI-02).

```text
function HistoryMenu({ history, items, undoName, undoTitle, redoName, redoTitle, onUndo, onRedo, onJump }: { history: History<any>; items: HistoryItem[]; undoName: string; undoTitle: string; redoName: string; redoTitle: string; onUndo(): void; onRedo(): void; onJump(position: number): void; })
```

#### `apps/web/src/components/Icons.tsx`

Biểu tượng vẽ tay bằng SVG, một nét 1,5 trên lưới 16 (không dùng ký tự Unicode hay phông biểu tượng).

```text
const ChevronRight = (p: P) =>
const HistoryIcon = (p: P) =>   // Đồng hồ có mũi tên quay ngược: lịch sử chỉnh sửa.
const Info = (p: P) =>
const Eye = (p: P) =>
const EyeOff = (p: P) =>
const Grip = (p: P) =>
const ToStart = (p: P) =>
const Back = (p: P) =>
const Forward = (p: P) =>
const Play = ({ className = 'h-4 w-4' }: P) =>
const Pause = ({ className = 'h-4 w-4' }: P) =>
const Repeat = (p: P) =>
const MusicNote = (p: P) =>   // Nốt móc đơn (♪): nút Gắn nhạc nhanh.
const Minus = (p: P) =>
const Plus = (p: P) =>
const Undo = (p: P) =>
const Redo = (p: P) =>
const Sun = (p: P) =>
const Moon = (p: P) =>
const Upload = (p: P) =>
const Mark = ({ className = 'h-5 w-5' }: P) =>   // Logo ứng dụng (SVG của người dùng): một bản cho theme sáng, một bản cho theme tối; CSS `.logo-*` chọn bản the…
const Lock = (p: P) =>
const Unlock = (p: P) =>
const RotateReset = (p: P) =>   // Mũi tên vòng: đặt lại góc xoay.
const ToFront = (p: P) =>
const LayerUp = (p: P) =>
const LayerDown = (p: P) =>
const ToBack = (p: P) =>
const AlignLeft = (p: P) =>   // Căn chỉnh và chia đều (T-68): vạch căn + hai khối.
const AlignHCenter = (p: P) =>
const AlignRight = (p: P) =>
const AlignTop = (p: P) =>
const AlignVCenter = (p: P) =>
const AlignBottom = (p: P) =>
const DistributeH = (p: P) =>
const DistributeV = (p: P) =>
const Duplicate = (p: P) =>
const Trash = (p: P) =>
const Download = (p: P) =>
const Pipette = (p: P) =>   // Ống hút màu (EyeDropper).
const More = ({ className = 'h-4 w-4' }: P) =>
const Close = (p: P) =>
const ChevronLeft = (p: P) =>   // ── Panel và timeline (Editor) ──
const PanelLeft = (p: P) =>   // Panel bên trái / phải / dưới: khung có một dải được tô (nút thu gọn, mở panel).
const PanelRight = (p: P) =>
const PanelBottom = (p: P) =>
const Stopwatch = (p: P) =>   // Đồng hồ bấm giờ: bật/tắt hoạt hình của một thuộc tính (như After Effects).
const Diamond = ({ className = 'h-4 w-4', filled }: P & { filled?: boolean }) =>
const KeyPrev = ({ className = 'h-4 w-4' }: P) =>   // Tới keyframe trước/sau: tam giác đặc (như bộ điều hướng keyframe của After Effects).
const KeyNext = ({ className = 'h-4 w-4' }: P) =>
const ZoomIn = (p: P) =>
const ZoomOut = (p: P) =>
const FitWidth = (p: P) =>   // Vừa khung: hai mũi tên chỉ vào nhau theo chiều ngang.
const Filter = (p: P) =>   // Lọc: chỉ hiện thuộc tính đang animate.
const RowsTaller = (p: P) =>   // Kéo cho hàng cao hơn / thấp hơn (timeline lớp): hai vạch ngang với mũi tên ra / vào.
const RowsShorter = (p: P) =>
const Scissors = (p: P) =>   // Kéo cắt: tách lớp tại vạch phát.
const Precomp = (p: P) =>   // Hai khung chồng nhau: precomp.
const PrecompRelease = (p: P) =>   // Khung nét đứt chứa hai khung nhỏ: gỡ precomp.
const CursorTool = (p: P) =>   // Bút/Cọ trên sân khấu (T-135)
const PenTool = (p: P) =>
const BrushTool = (p: P) =>
const RectTool = (p: P) =>
const EllipseTool = (p: P) =>
const NewLayer = (p: P) =>
const Flag = (p: P) =>
```

#### `apps/web/src/components/Inspector.tsx`

Inspector (UI-DIRECTION 5.3): mục đánh số 01, 02, 03…, phân cách bằng kẻ 1 px, không thẻ có bóng.

```text
function InspectorSection({ n, id, title, more, children }: { n: number; id: string; title: string; children: ReactNode; /** Có khi đang ở Cơ bản và mục có phần nâng cao. `edited`: phần nâng cao đang khác mặc định. */ more?: { open: boolean; edited: boolean; onToggle(): void }; })
function Facts({ rows }: { rows: [string, ReactNode][] })   // Dòng nhãn – giá trị chỉ đọc (mục Bài).
function ResetButton({ label, changed, disabled, onReset, text }: { label: string; changed: boolean; disabled?: boolean; onReset(): void; /** Thay chú thích mặc định "về giá trị bộ dựng sẵn". */ text?: string })   // Nút ↺ đưa một thông số về giá trị tham chiếu (giá trị của bộ dựng sẵn đang chọn), kiểu DaVinci Resolve / Prem…
function TickField({ label, checked, onChange, reference, testId, disabled, strong }: { label: string; checked: boolean; onChange(v: boolean): void; reference?: boolean; testId?: string; disabled?: boolean; strong?: boolean })   // Ô tick kèm ↺ (về giá trị `reference`; vắng thì không có ↺). Nhãn ở trong <label>, ↺ đứng ngoài để bấm ↺ không…
```

#### `apps/web/src/components/KeyframeTimeline.tsx`

Thân panel Timeline (UI-DIRECTION 5.3, DESIGN.md "Timeline"): bên trái là cây thuộc tính của widget đang chọn (đồng hồ bật hoạt hình, tên ngắn,

```text
interface KeySel   // Vùng chọn của Timeline: keyframe (`đường dẫn#chỉ số`) và dòng đang chọn (id của dòng, lib/timelineRows.ts; đí…
const NO_SEL
interface KeyframeTimelineProps
const PAD   // Lề trái của làn (px): keyframe ở 0:00 không bị cắt nửa ở mép.
function KeyframeTimeline({ widget, tempoMap, duration, playback, locked, sel, onSel, onAnimate, onAnimateMany, gesture, tree, onTree, onTreeReset }: KeyframeTimelineProps)
function PlayheadHead({ playback, pps }: { playback: Playback; pps: number })   // Đầu vạch phát trên thước.
function PlayheadLine({ playback, pps, tree, scroller, laneW }: { playback: Playback; pps: number; tree: number; scroller: React.RefObject<HTMLDivElement>; laneW: number })   // Vạch phát dọc qua các làn (dưới cột cây). Đang phát mà vạch chạy ra khỏi phần đang thấy thì cuộn theo từng tr…
```

#### `apps/web/src/components/LaneScroll.tsx`

Cuộn ngang của Timeline keyframe và Timeline lớp: thanh cuộn ngang riêng bắt đầu ở vạch chia cột tên

```text
function LaneScrollbar({ scroller, tree, contentW, viewW, testId }: { scroller: React.RefObject<HTMLDivElement>; tree: number; contentW: number; viewW: number; testId: string })   // Thanh cuộn ngang đồng bộ với `scroller` (scroller tự ẩn thanh ngang: overflow-x hidden). Chỉ hiện khi làn dài…
function useLaneWheel(scroller: React.RefObject<HTMLDivElement>, treeW: () => number)   // Bánh xe chuột trên `scroller`: Ctrl/⌘/Alt để listener thu phóng của timeline xử lý; còn lại theo laneWheel. t…
```

#### `apps/web/src/components/LanguageSelect.tsx`

Ô chọn ngôn ngữ giao diện.

```text
function LanguageSelect()
```

#### `apps/web/src/components/LayerMenu.tsx`

Menu chuột phải cho lớp (T-138): portal + `position: fixed` tại chỗ bấm, đặt bằng `useMenuPlacement` (placeMenu). Chỉ là khung: Editor quyết định mục

```text
interface LayerMenuItem
function LayerMenu({ at, label, items, back, onClose }: { at: { x: number; y: number }; label: string; items: readonly LayerMenuItem[]; /** Nơi nhận lại tiêu điểm (hỏi lúc đóng: phần tử cũ có thể đã bị xoá). */ back(): HTMLElement | null; onClose(): void; })
```

#### `apps/web/src/components/LayerTimeline.tsx`

Timeline lớp (tầng 1, D-69, T-112; UI-DIRECTION 5.3, DESIGN.md "Timeline lớp"): thay danh sách Lớp cũ. Bên trái là cột lớp (tay nắm đổi thứ tự,

```text
interface LayerTimelineProps
interface TrackEdit   // Track của dự án và các lệnh như danh sách Track ở Xem trước (App.tsx: moveTrack, toggleHidden, toggleSolo, pa…
function LayerTimeline(props: LayerTimelineProps)
```

#### `apps/web/src/components/LibraryPanel.tsx`

Màn Thư viện cộng đồng (T-25, T-160 (e), Datamatics: UI-DIRECTION 8.5, phác thảo .impeccable/mocks/datamatics/library-*.html).

```text
function catalogCodes(entries: readonly LibraryEntry[]): Map<string, string>   // Mã danh mục của mỗi mục: tiền tố theo loại + số thứ tự trong loại (theo đường dẫn), vd `VS-003`. Hàm thuần, x…
function Fingerprint({ sha, className = '' }: { sha: string; className?: string })   // Dấu vân tay mã vạch: 32 byte của SHA-256 thành 32 vạch 1 px (vị trí lệch và chiều cao theo byte). Cùng băm = …
type PreviewOn   // Xem trên dự án mẫu (dự án demo của ứng dụng) hay dự án đang mở.
const thumbKey = (e: LibraryEntry, on: PreviewOn, pkey: string) =>   // Khoá đệm: scene vẽ trên dự án của tôi thì theo khoá dự án; mọi thứ khác giống nhau dù xem trên đâu.
function loadThumb(e: LibraryEntry, deps: LibraryDeps, on: PreviewOn, ast: UnifiedProjectAST | null, pkey: string, onScene?: (scene: SceneDocument) => void): Promise<Thumb>   // Dựng ảnh của một mục (đã kiểm băm). Ưu tiên ảnh `preview` có trong index (repo cộng đồng dựng sẵn), trừ khi x…
function TrustBadge({ entry }: { entry: Pick<LibraryEntry, 'trust'> })   // Nhãn mức tin cậy: chữ + viền (không màu nhấn); "Chính thức" viền mực đậm, "Đã duyệt" viền điều khiển, "Cộng đ…
interface LibraryPanelProps
function LibraryPanel({ ast, pkey = '', userPresets, onUserPresets, onApply, onApplyNoteStyle, onApplyPayload, assets, onBackground, loadSampleAst, deps: depsIn, active }: LibraryPanelProps)
```

#### `apps/web/src/components/LiveLayout.tsx`

Bố cục "đang thấy" của widget tại vạch phát (D-64): khi vị trí/cỡ/góc có keyframe hoặc chạy theo nhạc, khung chọn trên canvas và các ô X/Y/W/H/Xoay

```text
interface LiveCtx
const hasLayoutAnim = (w: WidgetSpec) =>
function layoutAt(w: WidgetSpec, ctx: Omit<LiveCtx, 'playback'>, canvas: SceneDocument['canvas'], t: number): WidgetLayout   // Bố cục của `w` tại `t` (chỉ phần layout.* được áp; thuộc tính khác giữ nguyên).
function LiveLayout({ w, ctx, canvas, children }: { w: WidgetSpec; ctx: LiveCtx; canvas: SceneDocument['canvas']; children(l: WidgetLayout): ReactNode })   // Render-prop: con nhận bố cục tại vạch phát của widget.
function LiveOverlay({ ctx, scene, onLayouts, ...rest }: { ctx: LiveCtx } & Parameters<typeof EditorOverlay>[0])   // Lớp chỉnh sửa trên khung, với widget đang animate bố cục được đặt đúng chỗ tại vạch phát. `scale` đang animat…
```

#### `apps/web/src/components/MissingMidiPanel.tsx`

REQ-UI-08: dự án Reaper tham chiếu file .mid ngoài mà người dùng chưa nạp → nói rõ thiếu tệp nào, hậu quả, và cho nạp thêm

```text
function MissingMidiPanel({ info, level, busy, onAdd }: { info: ExternalMidiInfo; level: 'error' | 'warning'; busy: boolean; onAdd(files: File[]): void })
```

#### `apps/web/src/components/NoteTransitionEditor.tsx`

"Tự dựng chuyển động nốt" (T-18): bốn hàng pha (đang tới, chạm, đang kêu, vừa tắt), mỗi pha có độ dài, easing và sáu kênh số; xem trước một nốt lặp

```text
function NoteTransitionEditor({ value, onChange, disabled, share }: { value: CustomNoteTransition | undefined; onChange(v: CustomNoteTransition): void; disabled?: boolean; share?: ReactNode })
```

#### `apps/web/src/components/Notices.tsx`

Lỗi và cảnh báo khi đọc tệp, đã dịch. Lỗi (chặn việc dùng tệp) hiện đầy đủ từng cái.

```text
function Notices({ problems, basic = false }: { problems: Problem[]; basic?: boolean })   // `basic`: ở chế độ Cơ bản, cảnh báo không đổi hình gộp vào một dòng thu gọn KHÔNG màu vàng (xám trung tính); c…
```

#### `apps/web/src/components/NumberField.tsx`

Ô nhập số dùng chung (REQ-UI-15): gõ giá trị, phép tính, đơn vị, `+=`; ↑/↓ (Shift ×10, Alt ×0,1); Enter/rời ô để áp, Esc huỷ.

```text
function NumberField({ id, label, value, onChange, spec, className = '', disabled, describedBy, range, scrub = true, format, parse, syntaxErrorKey, testId }: { id?: string; label: string; value: number; onChange(v: number): void; spec: NumberSpec; className?: string; disabled?: boolean; describedBy?: string; range?: [number, number]; scrub?: boolean; format?(v: number): string; parse?(text: string): number | null; /** Khoá i18n thay câu lỗi cú pháp mặc định (câu mặc định nói về số và phép tính). */ syntaxErrorKey?: string; testId?: string })   // `disabled`: ô bị khoá (vd. vạch phát khi bật bàn phím, T-71); `describedBy`: id đoạn chú thích giải thích lý …
```

#### `apps/web/src/components/OptionField.tsx`

Một ô lựa chọn dùng chung (2026-12-03): nhóm nút chọn (`.seg`) hoặc ô thả xuống (`Select`), tự chọn cách bày theo `lib/optionLayout.ts`:

```text
interface OptionItem
interface OptionFieldProps
function OptionField({ kind, label, aria, value, options, onChange, disabled, testId, reset }: OptionFieldProps)
```

#### `apps/web/src/components/PackPreviewDialog.tsx`

Hộp "xem trước khi áp" gói preset (T-31): mở gói bằng ô dấu cộng thì chưa đổi gì trong dự án; hộp tóm tắt gói (tên, tác giả, giấy phép, loại,

```text
interface PackPreviewData
function PackPreviewDialog({ data, onApply, onCancel, destination }: { data: PackPreviewData; onApply(): void; onCancel(): void; /** Gói scene: nơi sẽ áp (tên cảnh đang chọn hoặc "Cả bài (n cảnh)", T-168). */ destination?: string })
```

#### `apps/web/src/components/PalettePanel.tsx`

Bảng màu cho track (T-49, REQ-UI-11), ở mục Track của thẻ Xem trước (cả Cơ bản lẫn Nâng cao). Tạo bảng màu (thêm/sửa từng ô bằng

```text
interface PaletteTrack
function PalettePanel({ tracks, onApply }: { tracks: readonly PaletteTrack[]; onApply(colors: Record<string, string>): void })
```

#### `apps/web/src/components/PanelChrome.tsx`

Phần khung dùng chung của panel đổi cỡ (Editor và Xem trước, DESIGN.md "Dải panel thu gọn"): nút thu gọn và dải mỏng của panel đã thu gọn.

```text
function PanelCollapse({ label, icon, onClick, testId }: { label: string; icon: ReactNode; onClick(): void; testId: string })   // Nút thu gọn panel (chỉ biểu tượng; tên và phím tắt ở chú thích).
function Rail({ side, label, title, onOpen, testId }: { side: 'left' | 'right'; label: string; title: string; onOpen(): void; testId: string })   // Dải mỏng của panel đã thu gọn: cả dải là một nút mở lại, tên panel chạy dọc (dưới 1024 px: một hàng ngang).
```

#### `apps/web/src/components/PitchField.tsx`

Ô cao độ của dải cao độ Piano Roll (T-129): là ô số (NumberField) theo số MIDI 0–127 nhưng HIỆN tên nốt (C2, C#3).

```text
function PitchField({ id, label, value, onChange }: { id: string; label: string; value: number; onChange(v: number): void })
```

#### `apps/web/src/components/PlaceStyleDialog.tsx`

Hộp thoại "Đặt vào đoạn bài" (D-87, T-171): thả ô phong cách video vào chỗ trống của Timeline thì hỏi đoạn nào sẽ thành cảnh.

```text
type PlaceChoice
function PlaceStyleDialog({ styleName, phases, duration, grid, at, hasScene, onCancel, onConfirm }: Props)
```

#### `apps/web/src/components/PsdDialog.tsx`

Hộp thoại Nạp ảnh Photoshop (D-79, VISUAL-LAYERS §1.3): chọn Tách lớp (mỗi lớp một lớp Ảnh trong một precomp) hoặc Một ảnh (ảnh ghép);

```text
interface PsdResult
function PsdDialog({ fileName, onImport, onClose }: Props)
```

#### `apps/web/src/components/QuickMusic.tsx`

Nút nốt nhạc (♪) "Gắn nhạc nhanh" (T-137) cạnh một ô số/màu: mở danh sách công thức; chọn một công thức là gắn hoạt hình cho ô đó (một bước hoàn tác).

```text
function QuickMusicButton({ widget, field, label, disabled, onAnimate }: { widget: WidgetSpec; field: AnimField; label: string; disabled?: boolean; onAnimate(path: string, anim: Animation | null): void; })
```

#### `apps/web/src/components/SceneCanvas.tsx`

Canvas xem trước: chỉ lo kích thước điểm ảnh/DPR và gọi renderFrame (T-05). Mọi bố cục và vẽ nằm ở Render Core,

```text
function SceneCanvas({ scene, derived, ast, t, blocked = false, onFrameTime }: { scene: SceneDocument; derived: Derived; ast: UnifiedProjectAST; t: number; blocked?: boolean; /** Thời gian thật (ms) của lần vẽ vừa xong, cho watchdog Xem trước (T-30, lib/frameWatchdog.ts). Đo ở đây, không ở Render Core (phải tất định). */ onFrameTime?(ms: number): void })   // `blocked`: phông chưa nạp xong nên không vẽ khung (không vẽ khung có chữ bằng phông dự phòng).
```

#### `apps/web/src/components/SceneStrip.tsx`

Dải Cảnh ở thẻ Xem trước (D-86 mục 3, T-167/T-168): một hàng dưới thanh phát, vẽ các cảnh của timeline gốc (nhóm `sceneGroup`) đúng chỗ của chúng trên cả bài.

```text
interface SceneStripProps
function SceneStrip({ widgets, duration, selected, onSelect, onOpen, onDropPreset, onDropStyleAt, name, playback }: SceneStripProps)
```

#### `apps/web/src/components/SchemaPanel.tsx`

Nạp schema nhị phân (T-10, REQ-PARSER-05, D-28): hiện khi định dạng không có parser dựng sẵn (`probeProject().needs.schema`).

```text
type SchemaRead
function readSchemaText(text: string, size = text.length): SchemaRead   // Đọc và kiểm một tệp schema. Thuần theo đầu vào chữ (tách khỏi File để test).
function SchemaPanel({ schemas, busy, onAdd, onRemove }: { schemas: { name: string }[]; busy: boolean; onAdd(schema: object): void; onRemove(index: number): void })
```

#### `apps/web/src/components/Select.tsx`

Ô chọn dùng chung: <select> gốc của trình duyệt (bàn phím, trình đọc màn hình giữ nguyên) bọc trong khung vẽ mũi tên

```text
const Select
```

#### `apps/web/src/components/SessionSettings.tsx`

Thẻ Cài đặt, mục "Phiên làm việc" (T-10): lưu/mở Project Pack, xoá phiên đã lưu trong trình duyệt, trạng thái tự lưu.

```text
type SaveState
function SessionSettings({ hasProject, busy, state, missing, onSavePack, onOpenPack, onDiscard }: { hasProject: boolean; busy: boolean; state: SaveState; missing: string[]; onSavePack(): void; onOpenPack(file: File): void; onDiscard(): void; })
```

#### `apps/web/src/components/SettingsSearch.tsx`

Ô "Tìm thiết lập" (REQ-UI-13, T-60) ở đầu inspector của Xem trước và bảng Thuộc tính của Editor. Câu tìm nằm trong `SettingsSearchContext`

```text
interface SettingsSearch
const SettingsSearchContext
const useSettingsSearch = () =>
function SettingsSearchBox()   // Ô tìm: Esc xoá chữ (và không lọt ra Editor để bỏ chọn widget).
function SearchEmpty()   // Dòng "Không có thiết lập nào khớp" cuối bảng: hiện khi đang tìm mà không mục nào trong cùng bảng có kết quả.
```

#### `apps/web/src/components/SharePreset.tsx`

"Chia sẻ thành preset…" (T-24): biểu mẫu dùng chung cho cột Phong cách video (cả khung), mục Hình thức (kiểu nốt), thư viện easing (đường cong) và Thiết lập hạt.

```text
function SharePreset({ onShare, defaultName, kind }: { onShare(info: PresetInfo, opts: { preview: boolean }): Promise<void>; defaultName: string; /** Loại preset (kiểu nốt, đường cong, hạt): thêm hậu tố vào data-testid để nhiều nút cùng hiện không trùng. */ kind?: string })   // "Chia sẻ thành preset" (T-24, CUSTOMIZATION §6.2): biểu mẫu tại chỗ (tên, tác giả, giấy phép SPDX bắt buộc, m…
const AUTHOR_KEY
```

#### `apps/web/src/components/SliderField.tsx`

Dòng thông số số dùng chung cho mọi bảng (REQ-UI-15, D-57): nhãn | ô số kéo được | nút ↺.

```text
function SliderField({ id, label, value, min, max, step, hardMin, hardMax, disabled, describedBy, reset, onChange }: { id: string; label: string; value: number; min: number; max: number; step: number; hardMin?: number; hardMax?: number; disabled?: boolean; describedBy?: string; reset?: number; onChange(v: number): void })   // `disabled` + `describedBy`: khoá ô, nối với chú thích lý do. `reset`: giá trị tham chiếu (bộ dựng sẵn đang ch…
```

#### `apps/web/src/components/SongFold.tsx`

Gập chi tiết mục "Bài" ở chế độ Nâng cao (1.0): mặc định gập, dòng tóm tắt hiện tên tệp âm thanh và độ lệch. Mẫu `details` + `.disclosure` như tempo-fold.

```text
function songSummary(t: (k: string, v?: Record<string, string | number>) => string, audioName: string | null, offsetMs: number): string   // Dòng tóm tắt: tên tệp âm thanh (hoặc "Chưa có âm thanh") và độ lệch khi khác 0. Hàm thuần để test.
function SongFold({ audioName, offsetMs, children }: { audioName: string | null; offsetMs: number; children: ReactNode })
```

#### `apps/web/src/components/SpectrumPathPicker.tsx`

Phổ tần hình Đường vẽ (T-53, 1.1): chọn một lớp Hình vẽ bằng Bút/Cọ để lấy đường nền. Đường được chép vào Phổ tần (không liên kết)

```text
function SpectrumPathPicker({ widgets, disabled, onPick }: { widgets: readonly WidgetSpec[]; disabled?: boolean; onPick(shapeId: string): void })
```

#### `apps/web/src/components/Splitter.tsx`

Thanh chia panel (DESIGN.md "Panel đổi cỡ", mẫu WAI-ARIA Window Splitter): kéo để đổi cỡ, nhấp đúp về cỡ mặc định,

```text
interface SplitterProps
function Splitter({ axis, grow, label, value, min, max, controls, onResize, onReset, onToggle, title, className = '', style, testId }: SplitterProps)
```

#### `apps/web/src/components/Stage.tsx`

Sân khấu (UI-DIRECTION 5.3, hướng E): khung video do Render Core vẽ, đặt như một bản in thử. Dấu cắt ở bốn góc,

```text
interface ExprOff   // Biểu thức lỗi đã tắt trong phiên (T-30, lib/exprGuard.ts): số lượng + nút bật lại.
function LiveCanvas({ scene, derived, ast, playback, fonts = 'ready', exprOff, atTime }: Pick<Props, 'scene' | 'derived' | 'ast' | 'playback' | 'fonts' | 'exprOff'> & { atTime?: number })   // Canvas tự theo dõi `t`: chỉ phần này vẽ lại mỗi khung hình.
const Crop = ({ className }: { className: string }) =>
function Stage({ scene, derived, ast, playback, styleName, proof, width, fonts, exprOff, onAspect, children, preview }: Props)
```

#### `apps/web/src/components/StatusIcon.tsx`

Biểu tượng trạng thái cho lỗi và cảnh báo. Bắt buộc đi kèm màu danger/warning (DESIGN.md "Danger-Is-Not-Accent"):

```text
function StatusIcon({ kind, className = 'h-4 w-4' }: { kind: 'error' | 'warning'; className?: string })   // Biểu tượng trạng thái cho lỗi và cảnh báo. Bắt buộc đi kèm màu danger/warning (DESIGN.md "Danger-Is-Not-Accen…
```

#### `apps/web/src/components/StylePanel.tsx`

Mục "Hình thức" của inspector: kiểu dáng nốt (toàn cục) và bàn phím. Chỉ sửa dữ liệu StyleConfig; việc vẽ nằm ở Render Core.

```text
const ADVANCED_STYLE_KEYS   // Trường chỉ có ở Nâng cao (REQ-UI-13). Dùng để biết phần nâng cao đang khác mặc định hay không.
function StylePanel({ style, keyboard, onStyle, onKeyboard, lanes = [], laneInfo = [], advanced = true, notePresets, onNotePreset, playhead, reference, pitchRange }: { /** Dải cao độ Piano Roll: Fit content hoặc Custom (nhập theo tên nốt). */ pitchRange?: { value: PitchRange; reference?: PitchRange; onChange(next: PitchRange): void }; reference?: NoteStyle; playhead?: { ratio: number; visible: boolean; scrollMode: 'SCROLL' | 'PAGE'; scrollModeRef?: 'SCROLL' | 'PAGE'; onScrollMode(m: 'SCROLL' | 'PAGE'): void; visibleSeconds: number; visibleSecondsRef?: number; onVisibleSeconds(v: number): void; /** Bề rộng widget (pt thiết kế): có thì chế độ Cuộn hiện tốc độ = bề rộng / số giây hiển thị và ô "Tốc độ" tương đương. */ widthPt?: number; /** Chế độ trang: đơn vị trang, số ô nhịp mỗi trang, thời gian nốt hiện trước (T-84). */ page?: { unit: 'SECONDS' | 'BARS'; bars: number; reveal: number; /** Nốt sắp tới đậm dần (revealFade). */ fade?: boolean; onFade?: (v: boolean) => void; unitRef?: 'SECONDS' | 'BARS'; barsRef?: number; revealRef?: number; onUnit(u: 'SECONDS' | 'BARS'): void; onBars(n: number): void; onReveal(s: number): void }; /** Vạch phát hiện/ẩn của bộ dựng sẵn áp gần nhất. */ visibleRef?: boolean; reference?: number; onChange(ratio: number): void; onVisible(visible: boolean): void }; notePresets?: readonly string[]; onNotePreset?(id: string): void; style: StyleConfig; keyboard: KeyboardStyle; onStyle(next: StyleConfig): void; onKeyboard(next: KeyboardStyle): void; lanes?: string[]; /** Tên lane của dự án (T-66): ô chọn lane gọi theo tên ("Mod Wheel (CC1)"). */ laneInfo?: readonly LaneChoice[]; advanced?: boolean })   // `lanes`: tên lane automation có trong dự án đang mở (cho nguồn phát sáng "automation"). `playhead`: vị trí vạ…
```

#### `apps/web/src/components/TempoPanel.tsx`

Ghi đè tempo (T-10, REQ-PARSER-07, D-24). Cơ bản: một ô BPM. Nâng cao: bảng điểm tempo (vị trí theo giây / Reaper / sixteenth, dấu nhịp).

```text
function TempoPanel({ source, draft, overridden, busy, advanced, onApply, onClear }: { source: string; draft: TempoDraft | null; overridden: boolean; busy: boolean; advanced: boolean; onApply(override: TempoOverride, draft: TempoDraft): void; onClear(): void; })
```

#### `apps/web/src/components/TextDialog.tsx`

Hộp thoại Chữ (D-78, T-138): mục **Chữ** của menu Thêm mở hộp thoại này. Bên trái là các mẫu (Ô chữ điền sẵn chỗ giữ; widget chữ có phần vẽ riêng),

```text
const templateLabelKey = (tpl: TextTemplate) =>   // Tên hiện của một mẫu: mẫu Ô chữ có khoá riêng, widget có phần vẽ riêng dùng tên mô tả phần vẽ đó.
function TextDialog({ scene, fontsReady, onPick, onClose }: { scene: SceneDocument; fontsReady: boolean; onPick(tpl: TextTemplate): void; onClose(): void })
```

#### `apps/web/src/components/TextPanel.tsx`

Mục "Chữ" của bảng Thuộc tính (T-72, SRS REQ-GRAPHICS-18, giao diện): sửa kiểu chữ của từng chỗ chữ trong widget.

```text
interface TextPanelProps
function TextPanel({ widget, styles, advanced, disabled, onRef, onStyles, onProps, reference, uses, onRenameStyle, onDeleteStyle }: TextPanelProps)
```

#### `apps/web/src/components/ThemeSelect.tsx`

"Giao diện ứng dụng" (REQ-UI-10, D-52): Sáng / Tối / Theo hệ thống và bảng màu nhấn. Chỉ đổi màu giao diện app,

```text
function useTheme(): [ThemePref, (p: ThemePref) => void]
function ThemeToggle({ pref, onChange }: { pref: ThemePref; onChange(p: ThemePref): void })   // Nút sáng/tối ở thanh trên: đổi sang chế độ ngược với chế độ đang thấy (kể cả khi đang "Theo hệ thống").
function AppearanceSettings({ pref, onChange }: { pref: ThemePref; onChange(p: ThemePref): void })   // Thẻ Settings: sáng/tối/theo hệ thống và bảng màu nhấn.
```

#### `apps/web/src/components/TimeField.tsx`

Ô nhập thời gian `m:ss` / `m:ss.s` / giây (T-81), nhận cả phép tính và dạng tương đối `+=` `-=` `*=` `/=` như ô số. Enter hoặc rời ô để áp; sai cú pháp thì trả về giá trị cũ; Esc …

```text
function TimeField({ id, label, value, onChange, emptyText, min = 0, max = 86400, className = '', disabled }: { id?: string; label: string; value: number | null; onChange(v: number | null): void; disabled?: boolean; /** Có thì cho phép ô trống (= null) và hiện chữ này làm gợi ý. */ emptyText?: string; min?: number; max?: number; className?: string; })
```

#### `apps/web/src/components/TimelinePanel.tsx`

Panel "Timeline" ở đáy thẻ Editor (UI-DIRECTION 5.3, DESIGN.md "Timeline", D-69): thanh tiêu đề luôn hiện (thu gọn/mở bằng nút hoặc Ctrl+J),

```text
interface Crumb
interface TimelinePanelProps
type TimelineView
function TimelinePanel({ open, onOpen, toggleHint, crumbs, keys, hasWidget, selectedCount, hasProject, view, onView, note, onNote, children }: TimelinePanelProps)
```

#### `apps/web/src/components/TimeSections.tsx`

Các mục thời gian của bảng Thuộc tính: chuyển động, nốt chủ, cách ghi tên nốt. Khoảng hiển thị và hiện dần/ẩn dần chỉnh trên thanh của lớp ở Timeline (D-69).

```text
function MotionSection({ n, widgetId, value, disabled, onChange }: { n: number; widgetId: string; value: WidgetMotion | undefined; disabled?: boolean; onChange(v: WidgetMotion | null, key?: string): void })   // Mục "Chuyển động" (mọi loại widget): hiệu ứng vào ở đầu khoảng hiển thị, hiệu ứng ra ở cuối, và một chuyển độ…
function NamingSection({ n, naming, onChange }: { n: number; naming: NoteNaming | undefined; onChange(v: NoteNaming | null): void })   // Mục "Cách ghi tên nốt" (P-12): một thiết lập chung cho mọi widget có tên nốt hoặc hợp âm. Trống = cách ghi cũ.
function KeySection({ n, tonic, onChange }: { n: number; tonic: number | undefined; onChange(t: number | null): void })
```

#### `apps/web/src/components/TrackPanel.tsx`

Danh sách track (REQ-UI-12, REQ-UI-14, UI-DIRECTION 5.3): hai cách trình bày.

```text
const MIN_CARD_PX   // Bề rộng tối thiểu của một thẻ (px) để nội dung không tràn. Không phải giới hạn số cột: số cột do người dùng c…
interface TrackLayout
const DEFAULT_TRACK_LAYOUT
function effectiveColumns(chosen: number | 'auto', widthPx: number, count: number, minCard = MIN_CARD_PX, gap = 8):    // Số cột thực vẽ: số người dùng chọn, nhưng không vượt số thẻ vừa bề rộng (hàm thuần, test được).
interface TrackView   // Ẩn/hiện và solo (REQ-UI-12). Có track solo thì chỉ các track solo được vẽ.
const EMPTY_VIEW
function isShown(id: string, v: TrackView): boolean
type PaintKind
function TrackPanel(props: Props)
function TrackLayoutBar({ value, onChange, count, reference }: { value: TrackLayout; onChange(v: TrackLayout): void; count: number; /** Bố cục mặc định: đích của ↺. */ reference?: TrackLayout })   // Thanh chọn kiểu trình bày: Lưới/Danh sách + số cột (ô nhập số, không giới hạn cứng ngoài số track).
function TrackColumnsHead({ p, className = '', compact, lead, padRight = 0 }: { p: Props; className?: string; compact?: boolean; lead?: ReactNode; padRight?: number })   // Hàng đầu danh sách: mắt và S chỉ là biểu tượng ở đúng cột, rê chuột thì có chú thích (kiểu bảng lớp của AE). …
```

#### `apps/web/src/components/Transport.tsx`

Thanh phát (Datamatics, UI-DIRECTION 8.7 mục 4): năm nút 32 px viền 1 px (về đầu, lùi một ô nhịp, phát, tới một ô nhịp, lặp);

```text
interface WaveData
function musicPos(p: { bar: number; beat: number; beatPhase: number }): string   // Vị trí nhạc dạng `ô.phách.phần-tư-phách`, ô nhịp đệm 3 chữ số (`036.2.1`). Hàm thuần, xuất để test.
function Transport({ playback, duration, wave, offsetMs = 0, ast, compact = false, onDropStyleAt }: { playback: Playback; duration: number; wave?: WaveData | null; offsetMs?: number; /** Thả ô phong cách lên thanh tua (D-87): `t` = giây tại điểm thả. */ onDropStyleAt?(t: number, payload: string): void; /** Có thì lùi/tới theo ô nhịp, hiện vị trí nhạc và nhãn đoạn bài. */ ast?: UnifiedProjectAST | null; /** Thanh gọn một hàng cho thẻ Chỉnh sửa (phác thảo editor-*.webp): nút, thời gian, thanh tua mã vạch 20 px, độ dài, lặp. */ compact?: boolean })
```

#### `apps/web/src/components/VideoStyles.tsx`

Cột "Video styles" / "Phong cách video" (UI-DIRECTION 5.3): chọn phong cách của KHUNG VIDEO, không phải theme app (D-52).

```text
re-export { VIDEO_STYLES, videoStyleBase }
function isEdited(id: string, base: NoteStyle): boolean   // Kiểu nốt hiện tại còn đúng như phong cách đã chọn không (để hiện "đã chỉnh").
interface UserPresets   // Cột phong cách + preset của người dùng. Mỗi ô (dựng sẵn hay của người dùng) giữ bản chỉnh dở của riêng nó khi…
interface ApplyScope   // Đích của ô phong cách (T-168, D-86): một precomp đang chọn ở Editor, hoặc cả bài (`target` = null).
function VideoStyles({ value, edited, onPick, thumb, presets, headerAction, onOpenLibrary, scope, onPreview }: { value: string; edited: boolean; onPick(id: string): void; /** Đích áp (vắng = cả bài, không hiện khối "Áp cho"). */ scope?: ApplyScope; /** Rê chuột / tiêu điểm vào một ô: xem thử trên sân khấu; rời thì null. */ onPreview?(id: string | null): void; thumb?(id: string): string | undefined; presets?: UserPresets; /** Nút ở cuối hàng tiêu đề (vd. thu gọn cột). */ headerAction?: ReactNode; /** Lối "Xem thêm trong Thư viện →" (UI-DIRECTION 8.5). */ onOpenLibrary?(): void })   // `edited`: ô đang chọn đã được chỉnh so với bản gốc.
```

#### `apps/web/src/components/WidgetSettings.tsx`

Mục "Thiết lập" của bảng Thuộc tính (T-68/T-06): thuộc tính riêng của từng loại widget (SRS REQ-WIDGET-02…08).

```text
const hasWidgetSettings   // Widget nào có mục Thiết lập.
const placeholderNames = (type: string) =>   // Tên chỗ giữ dùng được trong mẫu của widget: riêng của widget trước, rồi chỗ giữ chung (T-73).
interface TrackChoice
interface WidgetSettingsProps
function WidgetSettings({ widget, advanced, disabled, reference, onProps, tracks, onTracks, onTrackRanges, lanes = [], shapes = [], onAnimate, onResetAll, atDefaults }: WidgetSettingsProps)
```

#### `apps/web/src/i18n/I18nProvider.tsx`

Context đa ngôn ngữ: nạp locales/*.json, chọn và lưu ngôn ngữ, đặt lang/dir cho <html>.

```text
function I18nProvider({ children }: { children: ReactNode })
function useI18n()
```

#### `apps/web/src/lib/a11y.ts`

Mẫu radiogroup của WAI-ARIA: cả nhóm là một điểm Tab (chỉ ô đang chọn có tabIndex 0), phím mũi tên / Home / End

```text
function radioKeys(e: KeyboardEvent<HTMLElement>): void
const radioTab = (checked: boolean, first = false, anyChecked = true) =>   // tabIndex cho một ô radio: ô đang chọn nhận Tab; nếu chưa ô nào chọn thì ô đầu tiên nhận.
function isKeyboardFocused(el: Element): boolean   // Phần tử đang focus theo kiểu bàn phím? Dùng đúng bộ chọn `:focus-visible` của trình duyệt (chuột → không khớp…
function spaceBelongsToTransport(t: EventTarget | null, focusedByKeyboard: (el: Element) => boolean = isKeyboardFocused): boolean   // Space có thuộc về thanh phát không (phím tắt kiểu DAW)? • Ô gõ chữ/số, select, contentEditable: không, giữ ng…
function isTextEntry(t: EventTarget | null): boolean   // Đang gõ chữ/số (ô nhập, contentEditable)? Ctrl+Z toàn cục phải để nguyên cho trình duyệt hoàn tác chữ. Hẹp hơ…
function isTypingTarget(t: EventTarget | null): boolean   // Phím tắt khác (Home…): không nuốt khi đang gõ hoặc ở một điều khiển tự xử lý phím đó.
```

#### `apps/web/src/lib/agentApi.ts`

API cho AI agent (D-69 mục skill, T-113): `window.dawviz`, chỉ có khi mở app bằng đường dẫn có `?agent=1`. Dùng cho Claude in Chrome (công cụ chạy

```text
const AGENT_API_VERSION
const agentEnabled = (search: string) =>   // Có bật API không: chỉ khi URL có `agent=1`.
interface AgentStatus
interface ExportOptions
interface ExportResult
interface AgentHost
type FileLike   // Tệp từ dữ liệu agent đưa vào: File thật, hoặc `{ name, base64 }` / `{ name, text }` (Playwright, công cụ JS k…
function toFile(f: FileLike): File
function validateScene(json: unknown):    // Kiểm một scene/preset mà không áp: cảnh báo (`WARN_*`) hoặc lỗi (`ERR_*`) như khi mở tệp.
function createAgentApi(host: () => AgentHost)   // Dựng đối tượng `window.dawviz` từ host. Hàm nào cũng async để agent gọi đồng nhất bằng `await`.
type DawvizApi
```

#### `apps/web/src/lib/animateFields.ts`

Logic thuần của mục "Hoạt hình" (T-22): danh sách thuộc tính animate được của một widget (nhãn, giới hạn, giá trị tĩnh hiện tại),

```text
type PathKind   // `bool`/`choice` animate theo bậc (giữ rồi đổi tại keyframe).
interface AnimField
function animFields(type: WidgetType): AnimField[]   // Thuộc tính animate được của loại widget, theo thứ tự: bố cục, độ đục, rồi thuộc tính của widget (nhãn lấy từ …
function elField(path: string): AnimField | null   // Trường của một khoá `el:` (nhãn dựng bằng `elLabel`, labelKey là khoá nhãn thuộc tính). Không phải khoá phần …
const fieldOf = (type: WidgetType, path: string) =>   // Trường của một đường dẫn bất kỳ của widget: thuộc tính thường (animFields) hoặc khoá phần tử.
function elLabel(i18n: Pick<I18n, 't'>, path: string): string   // Nhãn đọc được của khoá phần tử, chỉ số hiện từ 1: "Cột 3–8 · Màu", "Ký tự 1 · Độ đục", "Mọi track · Dời dọc".
type ElScope   // Lựa chọn phạm vi của bộ chọn ở Animation Inspector.
function elPathFrom(kind: ElKind, scope: ElScope, a: number, b: number, prop: ElProp): string   // Khoá `el:` từ lựa chọn giao diện (chỉ số nhập từ 1, kẹp 1–10000; khoảng ngược thì đảo; khoảng dài hơn 256 phầ…
function staticValue(w: Pick<WidgetSpec, 'layout' | 'properties'> & Partial<Pick<WidgetSpec, 'clone' | 'echo'>>, path: string): KeyValue   // Giá trị tĩnh hiện tại của thuộc tính (điểm xuất phát của hoạt hình mới).
const newKeyAnimation = (w: Pick<WidgetSpec, 'layout' | 'properties'>, path: string, t: number) =>   // Hoạt hình mới: một keyframe tại `t` giữ đúng giá trị hiện tại (chưa đổi hình gì); người dùng thêm keyframe sa…
const SOURCE_RANGE
function newBinding(w: Pick<WidgetSpec, 'layout' | 'properties'>, f: AnimField, source: BindSource = 'note.hit'): Binding   // Binding mới: nguồn đi từ đầu tới cuối thang của nó; thuộc tính chạy từ giá trị hiện tại tới một giá trị khác …
const withSource = (b: Binding, source: BindSource) =>   // Đổi nguồn của binding: thang `from` theo nguồn mới.
const sourceRange = (s: BindSource) =>   // Thang của một nguồn: lane automation theo id (`track.automation.<id>`) luôn 0..1.
interface LaneChoice   // ── lane automation của dự án (T-66): danh sách chọn theo tên ──
function projectLanes(tracks: readonly LaneTrack[]): LaneChoice[]   // Lane có điểm trong các track (không trùng id; tên lấy từ track đầu tiên có lane đó), xếp: âm lượng, pan, mute…
const laneLabel = (i18n: Pick<I18n, 'has' | 't'>, id: string, lanes: readonly LaneChoice[] = []) =>   // Tên lane cho người dùng: lane có sẵn của ứng dụng (âm lượng, pan, mute) theo bản dịch; lane khác theo tên tro…
function bindSourcesFor(lanes: readonly LaneChoice[], current?: BindSource): BindSource[]   // Nguồn binding chọn được: 9 nguồn cố định + mỗi lane của dự án (trừ âm lượng/pan đã có nguồn riêng) + nguồn đa…
function sourceLabel(i18n: Pick<I18n, 'has' | 't'>, s: BindSource, lanes: readonly LaneChoice[] = []): string   // Nhãn của nguồn binding: nguồn cố định theo bản dịch; lane theo tên lane ("Lane: Mod Wheel (CC1)").
const sortKeys = (keys: Key[]) =>   // ── keyframe ──
function addKey(a: KeyAnimation, t: number, value: KeyValue): KeyAnimation   // Thêm keyframe tại `t` (giây). Giá trị: nếu đã có keyframe trước đó lấy giá trị của nó, không thì giá trị tĩnh…
const setKey = (a: KeyAnimation, i: number, patch: Partial<Key>) =>
function removeKey(a: KeyAnimation, i: number): KeyAnimation | null   // Bỏ keyframe thứ i; hết keyframe thì trả null (bỏ cả hoạt hình).
function keyTimeText(at: Key['at']): string   // Mô tả mốc của keyframe không phải giây (chỉ đọc trong giao diện).
const isKeyAnimation = (a: Animation) =>
function switchAnimMode(prev: Animation | undefined, mode: 'keys' | 'bind' | 'expr', fresh: () => Animation): Animation   // Hoạt hình mới khi đổi "cách thay đổi" của một thuộc tính (`stagger` do người gọi gắn lại). Keyframe → Biểu th…
const SOURCES
```

#### `apps/web/src/lib/animDiff.ts`

So sánh hai hoạt hình để nhãn lịch sử nói đúng điều đã đổi (D-64): thêm/xoá/dời keyframe, đổi giá trị, đường cong, cách đi tiếp, lặp,

```text
type AnimChange
function diffAnimate(before: Record<string, Animation> | undefined, after: Record<string, Animation> | undefined): AnimChange[]   // Mọi thay đổi giữa hai bảng `animate` (đường dẫn → hoạt hình), theo thứ tự đường dẫn.
```

#### `apps/web/src/lib/ase.ts`

Bộ đọc Adobe Swatch Exchange (.ase) cho bảng màu track (T-49, REQ-UI-11). Hàm thuần nhận Uint8Array, không gọi mạng.

```text
class AseError extends Error
function cmykToRgb(c: number, m: number, y: number, k: number): [number, number, number]   // CMYK → RGB bằng công thức đơn giản r = (1-c)(1-k): chỉ là XẤP XỈ, không dùng hồ sơ màu ICC nên màu in thật sẽ…
function labToRgb(L: number, a: number, b: number): [number, number, number]   // CIE LAB (D50, L 0–100) → XYZ D50 → sRGB (ma trận sRGB đã thích nghi D50, Lindbloom), cắt về gam sRGB.
function parseAse(bytes: Uint8Array): PaletteParse   // Đọc tệp .ase. Ném AseError nếu không phải ASE (thiếu chữ ký "ASEF" hoặc bản khác 1.0); mục hỏng chỉ tăng skip…
```

#### `apps/web/src/lib/assetsRuntime.ts`

Phần chạy trong trình duyệt của tài nguyên phiên (T-21): giải mã ảnh (SVG qua <img>, không chèn vào DOM nên không chạy script), nạp phông

```text
interface SessionAsset
interface AssetsApi
interface ExportAssets
const AssetsContext
const useAssets = () =>
async function decodeImage(meta: AssetMeta, bytes: Uint8Array): Promise<ImageBitmap>
async function loadFontBytes(family: string, bytes: Uint8Array, set: FontFaceSet, name = family): Promise<void>   // Nạp phông vào một FontFaceSet (document.fonts hoặc self.fonts của Worker).
```

#### `apps/web/src/lib/audioAsset.ts`

Nạp tệp âm thanh mix (T-08, §6.2.1). Thứ tự kiểm: kích thước → thời lượng từ metadata → giải mã → thời lượng thật.

```text
type AudioErrorCode
class AudioLoadError extends Error
  constructor(code: AudioErrorCode, message: string, details: Record<string, unknown> = {})
interface PcmBuffer   // Phần của AudioBuffer mà ứng dụng cần.
interface AudioAsset
interface LoadDeps
async function loadAudioAsset(file: File, deps: LoadDeps): Promise<AudioAsset>
const browserDeps
```

#### `apps/web/src/lib/audioEngine.ts`

Điều khiển AudioContext cho đồng hồ chủ (T-08, §6.2.2). Toán thời gian nằm ở masterClock.ts/audioMap.ts; ở đây chỉ lên lịch nút nguồn

```text
interface ParamLike
interface GainLike
interface SourceLike
interface AudioContextLike
interface EngineDeps
interface BufferLike
const START_LEAD
const LOOKAHEAD
const PUMP_MS
const MAX_BACKSTEP   // Lùi nhỏ hơn mức này (giây) trong đoạn phát liên tục chỉ là nhiễu/trễ khung: kẹp không lùi. Lớn hơn là thật.
const FADE
interface AudioEngine
function createAudioEngine(deps: EngineDeps): AudioEngine
const browserEngineDeps   // Phụ thuộc thật: AudioContext 48 kHz (không hỗ trợ thì mặc định, trình duyệt tự đổi tần số), timer của cửa sổ,…
```

#### `apps/web/src/lib/audioLength.ts`

Cảnh báo lệch độ dài giữa tệp âm thanh và dự án (T-08, §6.2.6). Hàm thuần; ngưỡng là [PROVISIONAL] và không đối xứng:

```text
const SHORT_ABS   // Cảnh báo lệch độ dài giữa tệp âm thanh và dự án (T-08, §6.2.6). Hàm thuần; ngưỡng là [PROVISIONAL] và không đ…
interface LengthCheck
function audioLengthCheck(audioSec: number, projectSec: number, offsetSec = 0): LengthCheck
```

#### `apps/web/src/lib/audioLimits.ts`

Giới hạn nạp tệp âm thanh (T-08, §6.2.1; REQ-PARSER-00 / NFR-SEC-04, REQ-WIDGET-07). Các số là [PROVISIONAL].

```text
const AUDIO_SAMPLE_RATE   // Giới hạn nạp tệp âm thanh (T-08, §6.2.1; REQ-PARSER-00 / NFR-SEC-04, REQ-WIDGET-07). Các số là [PROVISIONAL].
const MAX_AUDIO_BYTES
const MAX_AUDIO_SECONDS
const MAX_UNKNOWN_DURATION_BYTES   // Nhánh không đọc được metadata (MP3 VBR…): 48 MB = 20 phút ở 320 kbps; lớn hơn thì không giải mã mù.
const AUDIO_EXTENSIONS
const AUDIO_ACCEPT
const hasAudioExtension = (name: string) =>
```

#### `apps/web/src/lib/audioMap.ts`

Ánh xạ thời gian dự án ↔ vị trí trong tệp âm thanh (T-08, Technical Design §6.2.3). Hàm thuần.

```text
const OFFSET_LIMIT_MS   // Giới hạn offset (REQ-WIDGET-07): ±10 s, bước 1 ms.
const clampOffsetMs = (ms: number) =>
const mapToBuffer = (t: number, offsetMs: number) =>   // Vị trí trong buffer (giây) ứng với thời gian dự án `t`. `offsetMs > 0`: âm thanh trễ (đầu tệp rơi vào t = off…
interface Segment
function planSegment(t0: number, tEnd: number, offsetMs: number, bufferDuration: number): Segment | null   // Đoạn phát từ thời gian dự án `t0` tới `tEnd`. Trả null nếu trong khoảng đó không có âm thanh (trước đầu hoặc …
type ExportSegment
function exportSegments(rangeStart: number, rangeEnd: number, offsetMs: number, bufferDuration: number): ExportSegment[]   // Kế hoạch cắt âm thanh cho một khoảng xuất [rangeStart, rangeEnd] (REQ-EXPORT-03): im lặng ở phần thiếu, âm th…
```

#### `apps/web/src/lib/audioPeaks.ts`

Sóng âm cho thanh tua (T-08, §6.2.5). Hàm thuần, tất định: ô cơ sở cố định 512 mẫu theo vị trí tuyệt đối trong tệp,

```text
const PEAK_BUCKET
function downmixMono(channels: readonly Float32Array[], start: number, end: number): Float32Array   // Trộn mono (L+R)/2 ở độ chính xác Float32, thứ tự cố định. Một kênh thì trả nguyên.
interface PeaksAccumulator
function createPeaksAccumulator(): PeaksAccumulator   // Cộng dồn (min, max) theo ô 512 mẫu. Không giữ PCM. `finish` trả [min0, max0, min1, max1, …] (ô cuối có thể ng…
function reducePeaks(base: Float32Array, columns: number):    // Rút gọn mức cơ sở về `columns` cột: min/max theo nhóm ô, không nội suy. Trả cả đỉnh tuyệt đối để chuẩn hoá kh…
function peaksPath(p: { data: Float32Array; peak: number }, height: number): string   // Đường SVG (các vạch dọc) cho viewBox rộng `cols`, cao `height`, tâm ở giữa. Chuẩn hoá theo đỉnh; im lặng hoàn…
function placePeaks(base: Float32Array, audioDur: number, offsetSec: number, duration: number, cols: number):    // Sóng âm đặt lên trục thời gian của dự án: tệp dài `audioDur` giây, bắt đầu ở `offsetSec` (âm thì phần trước m…
function envelopeForSpan(base: Float32Array, audioDur: number, offsetSec: number, spanSec: number, cols: number): Float32Array   // Đường bao biên độ 0..1 của sóng âm cho đường sin trên thanh tua (D-86 mục 1): đặt tệp lên trục `spanSec` giây…
```

#### `apps/web/src/lib/audioWorkers.ts`

Tạo Worker sóng âm qua chính sách Trusted Types (NFR-SEC-06), như parseInWorker.ts.

```text
const peaksInWorker = (id: string, buf: PcmBuffer) =>
const spectrumInWorker = (id: string, buf: PcmBuffer) =>   // Bảng đặc trưng phổ cho widget Audio Spectrum (T-53); tính trong Worker, đệm theo định danh tệp.
```

#### `apps/web/src/lib/backgroundImage.ts`

Nạp ảnh nền (T-21, AD-12): tài nguyên của phiên. Kiểm kích thước và định dạng TRƯỚC khi giải mã; ảnh quá lớn về điểm ảnh được thu nhỏ khi giải mã

```text
const MAX_BACKGROUND_BYTES   // Nạp ảnh nền (T-21, AD-12): tài nguyên của phiên. Kiểm kích thước và định dạng TRƯỚC khi giải mã; ảnh quá lớn …
const MAX_BACKGROUND_EDGE
const BACKGROUND_ACCEPT
type BackgroundErrorCode
class BackgroundError extends Error
  constructor(code: BackgroundErrorCode, message: string, details: Record<string, unknown> = {})
const hasImageExtension = (name: string) =>
const imageExt = (name: string) =>   // Phần mở rộng chuẩn hoá (png, jpg, webp, gif) để đặt tên tệp trong Project Pack.
function targetSize(w: number, h: number, max = MAX_BACKGROUND_EDGE):    // Cỡ giải mã: giữ tỉ lệ, cạnh dài không quá `max`; không đổi nếu đã nhỏ hơn.
interface BitmapLike
interface DecodeDeps
const browserDecode
async function loadBackground(file: File, deps: DecodeDeps = browserDecode): Promise<BitmapLike>
```

#### `apps/web/src/lib/barcode.ts`

Mã vạch nốt (D-82/D-84, UI-DIRECTION 8.5 và 8.7 mục 2): nhịp đánh nốt của dự án gom vào cột điểm ảnh, vẽ thành vạch dọc 1 px.

```text
interface BarNote   // Một nốt tối thiểu (giây). `ASTNote` của AST thoả khi ánh xạ `startTimeSeconds`/`endTimeSeconds`.
interface Barcode
function binNotes(notes: readonly BarNote[], duration: number, columns: number): Barcode   // Gom nốt vào `columns` cột đều nhau trên [0, duration]. Nốt bắt đầu ngoài [0, duration] hoặc không phải số hữu…
type ShownFn   // Track hiện? Truyền `(id) => isShown(id, view)` (components/TrackPanel.tsx: ẩn và solo). Mặc định: mọi track h…
function barcodeKey(trackId: string | null, columns: number, shownKey = ''): string   // Khoá bộ nhớ đệm: một lần cho mỗi (dự án, track, bề rộng, tập track hiện). Dự án mới = AST mới, đệm cũ tự giải…
function songBarcode(ast: Ast, columns: number, shown?: ShownFn, shownKey = ''): Barcode   // Mã vạch cả bài: gộp nốt của mọi track đang hiện (track ẩn không góp). `shownKey` phải đổi khi tập track hiện …
function trackBarcode(ast: Ast, trackId: string, columns: number): Barcode   // Mã vạch của một track (không phụ thuộc track ẩn: dòng track vẫn hiện mã vạch của chính nó). Track không có th…
function rangeBarcode(ast: Ast, columns: number, from: number, to: number, shown?: ShownFn, shownKey = ''): Barcode   // Mã vạch cả bài nhưng chỉ cho đoạn [from, to] giây (Timeline phóng to: chỉ vẽ phần đang thấy, canvas không bao…
const barHeight = (density: number, floor = 0.3) =>   // Chiều cao tương đối của vạch cột `i`: 0 nếu không có nốt, còn lại từ `floor` tới 1 theo mật độ.
const SINE_WAVELENGTH   // Bước sóng (px) của đường sin trên thanh tua: cố định theo px để đường luôn đọc là sóng sin, bất kể bề rộng.
function sinePoints(envelope: ArrayLike<number>, width: number, height: number, minAmp = 0.12): Float32Array   // Điểm đường sin mảnh của thanh tua (8.7 mục 4), dạng phẳng [x0, y0, x1, y1, ...] mỗi 1 px. Biên độ lấy từ `env…
```

#### `apps/web/src/lib/barPosText.ts`

Ô vị trí nhạc của thanh phát (`ô.phách.phần tư phách`, cùng cách hiện `012.3.3`): đọc chuỗi người dùng gõ thành giây theo lưới ô nhịp của dự án (tempo map + dấu nhịp,

```text
function gridSecToTick(g: BarGrid, sec: number): number   // Giây → tick theo tempo của lưới.
function gridTickToSec(g: BarGrid, tick: number): number   // Tick → giây theo tempo của lưới (tick âm → 0).
function barStartTick(g: BarGrid, bar0: number): number   // Tick đầu ô nhịp `bar0` (đếm từ 0).
function parseBarPosInput(text: string, g: BarGrid, currentSec: number, duration: number): number | null   // Chuỗi `ô.phách.tick` → giây (đã kẹp trong [0, duration]), hoặc null nếu sai. `currentSec` là vị trí đang phát…
```

#### `apps/web/src/lib/calibrationRunner.ts`

Chạy bài đo độ trễ thiết bị (T-82): lên lịch tiếng trên một AudioContext riêng, ghi lần gõ theo "giờ nghe được", tính kết quả.

```text
interface CalBuffer
interface CalSource
interface CalCtx
interface CalDeps
const LEAD   // Đệm từ lúc resume tới tiếng đầu tiên (giây).
type CalPhase
interface CalStatus
interface Calibration
function createCalibration(deps: CalDeps): Calibration
```

#### `apps/web/src/lib/calibrationSounds.ts`

Tiếng kick và snare tổng hợp cho bài đo độ trễ (T-82). Hàm thuần, tất định (không Math.random): cùng tần số lấy mẫu → cùng mẫu.

```text
function synthKick(sampleRate: number): Float32Array   // Kick: sin quét từ 150 Hz xuống 50 Hz, tắt theo hàm mũ, ~180 ms.
function synthSnare(sampleRate: number): Float32Array   // Snare: nhiễu trắng (LCG cố định) trộn âm 190 Hz, tắt nhanh, ~140 ms. Sắc hơn kick để dễ nghe ra phách 3.
```

#### `apps/web/src/lib/canvasFilter.ts`

Trình duyệt có vẽ được `ctx.filter` không (Safari thì không). Render Core không dò, nên giao diện báo để người dùng biết bộ lọc sẽ bị bỏ qua (T-34a).

```text
const canvasFilterSupported = () =>   // Trình duyệt có vẽ được `ctx.filter` không (Safari thì không). Render Core không dò, nên giao diện báo để ngườ…
```

#### `apps/web/src/lib/clock.ts`

Đồng hồ phát: hàm thuần, kiểm thử được không cần DOM. Thời gian chỉ là số `t` (giây); khung hình là hàm của t (ARC-01).

```text
interface ClockState   // Đồng hồ phát: hàm thuần, kiểm thử được không cần DOM. Thời gian chỉ là số `t` (giây); khung hình là hàm của t…
const initialClock
function advance(s: ClockState, dtSeconds: number, duration: number, loop: boolean | { start: number; end: number } = false): ClockState   // `loop`: true = lặp cả bài; { start, end } = lặp một đoạn (T-08, qua `validLoop`).
const seek = (s: ClockState, t: number, duration: number) =>
const togglePlay = (s: ClockState, duration: number) =>
```

#### `apps/web/src/lib/color.ts`

Đọc và ghi mã màu cho bộ chọn màu dùng chung (T-49, REQ-UI-11). Hàm thuần, không DOM.

```text
interface Rgba   // r, g, b: 0..255 (số thực được); a: 0..1.
interface Hsva
type ColorFormat
const COLOR_FORMATS
const CSS_COLOR_NAMES
function hsvToRgb(h: number, s: number, v: number): [number, number, number]
function hslToRgb(h: number, s: number, l: number): [number, number, number]
function rgbToHsv(r: number, g: number, b: number): [number, number, number]
function rgbToHsl(r: number, g: number, b: number): [number, number, number]
function oklchToRgb(L: number, C: number, H: number): [number, number, number]   // oklch → sRGB 0..255 (ngoài gam màu thì kẹp từng kênh).
function parseColor(input: string): Rgba | null   // Đọc một mã màu ở mọi định dạng hỗ trợ; không đọc được → null.
function toHex(c: Rgba, alpha = true): string   // Mã chuẩn: `#rrggbb`, hoặc `#rrggbbaa` khi `alpha` và màu không đục hẳn.
function normalizeColor(input: string, alpha = true): string | null   // Đọc rồi xuất mã chuẩn; không đọc được → null. `alpha: false` bỏ alpha (ô chỉ nhận màu đục).
function sameColor(a: string, b: string): boolean   // Hai mã có cùng màu không (không phân biệt hoa thường, #rgb = #rrggbb, alpha ff = không alpha).
function formatColor(c: Rgba, f: ColorFormat, alpha = true): string   // Chuỗi hiển thị theo cách đang chọn (HEX in hoa cho dễ đọc; các dạng khác theo cú pháp CSS mới).
function toHsva(c: Rgba): Hsva   // Rgba ↔ Hsva (bảng chọn làm việc trên HSV để vùng S/V và thanh hue không nhảy khi màu xám).
function fromHsva(c: Hsva): Rgba
```

#### `apps/web/src/lib/commands.ts`

Tài liệu có hoàn tác và các lệnh (T-07, Technical Design §6.4). Hàm dựng lệnh nhận `doc` hiện tại để lấy giá trị "trước";

```text
type TrackId
interface Doc
type Cmd
const CUSTOM_STYLE
const pianoIndex = (s: SceneDocument) =>   // Piano Roll đầu tiên của scene (hiện scene chỉ có một).
const pianoOf = (s: SceneDocument) =>
const patchNoteStyle = (d: Doc, next: NoteStyle) =>   // Đổi kiểu nốt toàn cục. Gộp theo trường đổi (kéo một thanh trượt = một bước).
const applyNotePreset = (d: Doc, base: NoteStyle, presetId?: string) =>   // Chọn bộ kiểu nốt dựng sẵn: thay cả `base`; hoàn tác trả lại đủ các chỉnh tay trước đó. Không gộp.
const patchKeyboard = (d: Doc, next: KeyboardStyle) =>
const setPlayheadRatio = (d: Doc, ratio: number) =>   // Vị trí vạch phát của Piano Roll (0,05–0,95 bề rộng, REQ-GRAPHICS-16). Kéo/gõ liên tiếp gộp thành một bước. Kh…
interface PitchRange   // Dải cao độ của Piano Roll: Fit content hoặc Custom (pitchMin/pitchMax là số MIDI, min ≤ max). Gõ liên tiếp gộ…
const pitchRangeOf = (p: PianoRollProps) =>
const setPitchRange = (d: Doc, next: PitchRange) =>
const setScrollMode = (d: Doc, mode: PianoRollProps['scrollMode']) =>   // Cách nốt chạy: cuộn qua vạch cố định (SCROLL) hoặc theo trang với vạch phát chạy ngang (PAGE).
const setVisibleSeconds = (d: Doc, sec: number) =>   // Số giây trải trên bề rộng Piano Roll: tỉ lệ thời gian ở chế độ cuộn, độ dài một trang ở chế độ trang. Kéo liê…
type PageKey   // Thuộc tính của chế độ trang (T-84): đơn vị trang, số ô nhịp mỗi trang, thời gian nốt hiện trước, nốt sắp tới …
const setPageProp
const setPlayheadVisible = (d: Doc, visible: boolean) =>   // Hiện/ẩn vạch phát (REQ-GRAPHICS-16). Ẩn chỉ bỏ nét vẽ; nốt vẫn phát tại vị trí vạch.
const patchTrackStyle = (d: Doc, id: TrackId, patch: Partial<NoteStyle> | null) =>   // Ghi đè kiểu nốt của một track (`patch` = null: bỏ ghi đè).
const applyTrackPalette = (d: Doc, colors: Record<TrackId, string>) =>   // Áp bảng màu cho track (T-49, REQ-UI-11): `colors` là màu đã gán theo id (lib/palette.ts `assignPalette`). Mỗi…
const setVideoStyle = (d: Doc, id: string, working?: SceneDocument) =>   // Thay cả scene bằng scene của phong cách `id`, giữ ghi đè theo track (hành vi cũ). Kiểu nốt tay chỉnh và bố cụ…
const loadPreset = (d: Doc, scene: SceneDocument, working?: SceneDocument) =>   // Mở preset: thay scene (và đánh dấu phong cách 'custom'). Một bước hoàn tác. `working`: bản đã chỉnh dở của pr…
const patchBrightness = (d: Doc, id: TrackId, next: BrightnessConfig) =>   // ── độ sáng nền theo track ──
const toggleHidden = (d: Doc, id: TrackId) =>
const toggleSolo = (d: Doc, id: TrackId) =>
const setHiddenOf = (d: Doc, id: TrackId, on: boolean) =>
const setSoloOf = (d: Doc, id: TrackId, on: boolean) =>
const setAllHidden = (d: Doc, hidden: boolean, keep: ReadonlySet<TrackId> = new Set()) =>   // `keep`: track đang khoá (T-52, D-57) giữ nguyên trạng thái ẩn/hiện của nó.
const toggleAllHidden = (d: Doc, keep: ReadonlySet<TrackId> = new Set()) =>   // Ô "bật/tắt tất cả" của cột mắt: đang có track ẩn (không khoá) thì hiện hết trước; đã hiện hết thì ẩn hết. Tra…
const clearSolo = (d: Doc, keep: ReadonlySet<TrackId> = new Set()) =>   // Ô "bỏ solo tất cả" của cột S. Track khoá giữ solo của nó.
const moveTrack = (d: Doc, id: TrackId, to: number) =>
const setAudioOffset = (d: Doc, ms: number) =>   // Đặt offset âm thanh (ms). Gõ/bấm ± liên tiếp gộp thành một bước. Kẹp ±10 s, làm tròn 1 ms.
const patchLayout = (d: Doc, widgetId: string, patch: Partial<WidgetLayout>) =>   // Đổi layout widget (x, y, width, height, rotation, anchor). Gộp theo widget: kéo/đổi cỡ/xoay trong một cử chỉ …
const patchLayouts = (d: Doc, patches: Record<string, Partial<WidgetLayout>>) =>   // Đổi layout của một hoặc nhiều widget trong MỘT lệnh (Editor: kéo, đổi cỡ, xoay, xoay nhóm). Gộp theo tập widg…
const renameWidget = (d: Doc, widgetId: string, name: string | null) =>   // Đổi tên lớp (widget). `name` null = bỏ tên riêng, dùng tên theo loại. Kiểm trùng tên làm ở `lib/layerName.ts`…
const setWidgetTracks = (d: Doc, widgetId: string, mode: 'ALL' | 'MANUAL', indices: number[]) =>   // Chọn track cho một widget (T-73): `ALL` = mọi track đang hiện, `MANUAL` = chỉ các track có chỉ số trong `indi…
const setWidgetTrackRanges = (d: Doc, widgetId: string, ranges: readonly TrackRange[]) =>   // Đổi tập track theo đoạn của widget (T-52, `WidgetSpec.trackRanges`). Rỗng = bỏ hẳn trường (widget theo `track…
const patchWidgetProps = (d: Doc, widgetId: string, patch: Record<string, unknown>) =>   // Đổi một số thuộc tính (`properties`) của widget.
const spectrumPathFromShape = (d: Doc, spectrumId: string, shapeId: string) =>   // Phổ tần hình Đường vẽ (T-53): lấy đường nền từ một lớp Hình PATH (bản sao, không liên kết) và đặt khung Phổ t…
const widgetResetProps = (scene: SceneDocument, w: WidgetSpec) =>   // Thuộc tính mặc định của loại widget này trong scene hiện tại (Bản nhạc: mực theo màu nền khung, như lúc thêm …
const widgetAtDefaults = (scene: SceneDocument, w: WidgetSpec) =>   // Widget đã ở mặc định của loại (thuộc tính bằng mặc định và không còn hoạt hình thuộc tính): nút "Đặt lại cả w…
const resetWidgetProps = (d: Doc, widgetId: string) =>   // "Đặt lại cả widget" (1.0): đưa MỌI thuộc tính riêng của widget về mặc định của loại, bỏ hoạt hình của các thu…
const patchTextRef = (d: Doc, widgetId: string, field: string, next: TextRef, path: string) =>   // Đổi ghi đè kiểu chữ của một chỗ chữ (T-72). `path` là thuộc tính vừa đổi: kéo/gõ liên tiếp cùng thuộc tính gộ…
type TextStylesKind   // Đổi bộ kiểu chữ của scene ("Lưu thành kiểu mới", "Cập nhật kiểu", chọn một kiểu từ Thư viện của tôi: chép vào…
const setTextStyles = (d: Doc, styles: TextStyleSet, widgetId: string, field: string, ref: TextRef, kind: TextStylesKind) =>
const renameTextStyle = (d: Doc, id: string, name: string) =>   // Đổi tên một kiểu chữ của dự án (T-126). Chạy trên Doc gốc: kiểu là của cả dự án.
const deleteTextStyle = (d: Doc, id: string) =>   // Xoá kiểu chữ người dùng tạo (T-126): mọi chỗ chữ đang dùng nó, ở gốc và trong mọi precomp, về kiểu gốc của ch…
const addWidget = (d: Doc, w: WidgetSpec, ref?: Record<string, unknown>) =>   // Thêm widget (T-68). Một bước hoàn tác.
const addWidgets = (d: Doc, ws: WidgetSpec[], refs: Doc['propsRef'] = {}, comps: Record<string, CompSpec> = {}) =>   // Thêm nhiều widget một lúc (nhân bản vùng chọn).
const replaceWidget = (d: Doc, w: WidgetSpec, label = 'web.cmd.toTextBox') =>   // Thay một widget bằng bản đã đổi loại ở đúng chỗ (lệnh "Chuyển thành Ô chữ", T-138 phần 2): giữ id và vị trí t…
const removeWidgets = (d: Doc, ids: readonly string[]) =>   // Xoá widget (T-68). Hoàn tác trả widget về đúng chỗ trong tài liệu (giữ thứ tự và zIndex). Con của widget bị x…
function parentCandidates(scene: SceneDocument, id: string): string[]   // Widget có thể làm cha của `id`: mọi widget khác trừ chính nó và con cháu của nó (tránh vòng lặp).
const setWidgetParent = (d: Doc, widgetId: string, parent: string | null) =>   // Đặt (hoặc bỏ, `null`) widget cha (parenting, 0.7.0). Cha tạo vòng lặp hoặc không tồn tại → không làm gì. Hoàn…
const setWidgetMatte = (d: Doc, widgetId: string, matte: WidgetMatte | null) =>   // Mặt nạ lớp (T-136, D-75): `null` = bỏ. Lớp mặt nạ phải cùng cấp, không phải chính nó hay precomp, không tự có…
const setWidgetBlend = (d: Doc, widgetId: string, blend: BlendMode) =>   // Chế độ hoà trộn của một lớp (`normal` = bỏ trường). Hoàn tác được.
const setWidgetVisible = (d: Doc, widgetId: string, visible: boolean) =>
const paintWidgetVisible = (d: Doc, widgetId: string, visible: boolean) =>   // Kéo qua các mắt của danh sách Lớp: đặt thẳng giá trị (không đảo). Lệnh nắm toàn bộ bảng hiện/ẩn nên gộp cả lầ…
const toggleAllWidgetsVisible = (d: Doc) =>   // Ô mắt ở hàng đầu danh sách Lớp: còn lớp ẩn thì hiện hết trước, đã hiện hết thì ẩn hết. Một bước hoàn tác.
const reorderZ = (d: Doc, widgetId: string, where: 'front' | 'back') =>   // Đưa widget lên trên cùng / xuống dưới cùng bằng cách đổi zIndex của nó.
const layerOrder = (s: SceneDocument) =>   // Thứ tự lớp như danh sách Lớp hiển thị: trên cùng trước (zIndex giảm dần; cùng zIndex thì widget đứng sau tron…
const moveLayer = (d: Doc, widgetId: string, to: number) =>   // Đưa lớp `widgetId` tới vị trí `to` trong danh sách Lớp (0 = trên cùng): kéo thả, lên/xuống một bậc, lên trên/…
const setWidgetVisibility = (d: Doc, widgetId: string, next: WidgetVisibility | null, key?: string) =>   // Đặt khoảng hiển thị theo thời gian của widget (REQ-GRAPHICS-14); `null` = bỏ (hiện suốt bài). `key` gộp các l…
const setWidgetAnimate = (d: Doc, widgetId: string, path: string, next: Animation | null, key?: string) =>   // Đặt hoạt hình của MỘT thuộc tính widget (T-22); `null` = bỏ. `key` gộp các lần chỉnh liên tiếp một ô thành mộ…
interface AnimEdit   // Một lần sửa gồm bố cục tĩnh và/hoặc nhiều hoạt hình của một widget (`null` = bỏ hoạt hình đường dẫn đó).
const editWidgetAnimation = (d: Doc, edits: Record<string, AnimEdit>, key?: string) =>   // Sửa bố cục và nhiều hoạt hình của một hay nhiều widget trong MỘT lệnh (D-64): kéo hình thoi Vị trí (x + y), k…
const setWidgetMotion = (d: Doc, widgetId: string, next: WidgetMotion | null, key?: string) =>   // Đặt chuyển động của widget (vào, ra, lặp theo nhịp; mọi loại widget); `null` = bỏ. `key` gộp các lần chỉnh li…
const setWidgetEffects = (d: Doc, widgetId: string, next: WidgetEffects | null, key?: string) =>   // Đặt hiệu ứng lớp của widget (T-34a: bộ lọc, tối góc, loé sáng); `null` = bỏ. `key` gộp các lần chỉnh liên tiế…
const setWidgetClone = (d: Doc, widgetId: string, next: WidgetClone | null, key?: string) =>   // Đặt nhân bản cả lớp (0.17.0, D-81 phần B); `null` = bỏ. `key` gộp các lần chỉnh liên tiếp một ô thành một bướ…
const setWidgetEcho = (d: Doc, widgetId: string, next: WidgetEcho | null, key?: string) =>   // Đặt vệt (Echo/Ghost trail, 0.17.0) của lớp; `null` = bỏ.
const setPhases = (d: Doc, phases: Phase[], key?: string) =>   // Đặt danh sách phase của bài (đã sắp theo `start`, tên không rỗng). Rỗng = bỏ hết.
const setCamera = (d: Doc, cam: CameraSpec | null, key?: string) =>   // Camera 2D của cả cảnh (T-34c); `null` = bỏ camera. `key` gộp các lần chỉnh liên tiếp cùng một ô thành một bướ…
const setTonic = (d: Doc, tonic: number | null) =>   // Đặt nốt chủ của bài (0 = C … 11 = B); `null` = bỏ (chỗ giữ `{bass}` hiện tên nốt thay vì bậc).
const setNoteNaming = (d: Doc, naming: NoteNaming | null) =>   // Cách ghi tên nốt/hợp âm của cả scene (P-12); `null` = cách ghi cũ (C♯, C4 = 60).
const setBackgroundSpec = (d: Doc, patch: Partial<BackgroundImageSpec>) =>   // Cách đặt ảnh nền (vừa khung, độ đục, làm tối). Ảnh là tài nguyên của phiên, không nằm trong scene. Kéo liên t…
const setCanvasSize = (d: Doc, width: number, height: number) =>   // Đổi cỡ khung thiết kế (256–4096 pt mỗi cạnh; tỉ lệ dựng sẵn 9:16 / 1:1 / 16:9 qua `setAspect`): mọi widget co…
const setAspect = (d: Doc, aspect: string) =>   // Đổi sang một tỉ lệ dựng sẵn (9:16 / 1:1 / 16:9); tỉ lệ không biết hoặc đang đúng tỉ lệ đó thì không làm gì.
const patchSnapping = (d: Doc, patch: Partial<SceneDocument['canvas']['snapping']>) =>
type LayerEdit   // Loại thao tác trên timeline lớp (tên lệnh và nhãn lịch sử).
const setLayers = (d: Doc, kind: LayerEdit, next: { widgets: WidgetSpec[]; comps?: Record<string, CompSpec>; layoutRef?: Doc['layoutRef']; propsRef?: Doc['propsRef'] }, mergeKey?: string, params?: Cmd['params']) =>   // Thay danh sách lớp (và sổ comp, mốc ↺ nếu có) trong MỘT lệnh: dời/cắt mép/tách thanh, gom precomp (lib/layerT…
const renameComp = (d: Doc, comp: string, name: string) =>   // Đổi tên một precomp (tên comp và tên các lớp COMP đang trỏ tới nó ở cùng khung nhìn không đổi theo: lớp có tê…
const applySceneToComp = (d: Doc, comp: string, src: SceneDocument) =>   // Áp một scene dựng sẵn (phong cách video, preset) vào nội dung của precomp `comp` (thẻ Xem trước, D-69: precom…
const compRefCount = (scene: SceneDocument, comp: string) =>   // Số lớp COMP (mọi độ sâu: gốc và trong mọi precomp) đang trỏ tới comp `comp`.
const applySceneToLayerComp = (d: Doc, layerPath: readonly string[], src: SceneDocument) =>   // Áp scene `src` cho precomp mà lớp COMP ở `layerPath` (id lớp từ gốc vào trong, lớp cuối là lớp COMP) đang trỏ…
const addStyleScene = (d: Doc, src: SceneDocument, o: { name: string; from: number; to: number; phases?: Phase[] }) =>   // Thêm một cảnh mang phong cách `src` cho đoạn [from, to) ở Timeline gốc (D-87): comp mới chứa các widget của `…
interface CompContent   // Nội dung một precomp (widget + mốc ↺ của chúng) để nhớ lại trước khi áp preset và quay về sau đó (T-168).
const compContentOf = (d: Doc, comp: string) =>
const restoreCompContent = (d: Doc, comp: string, content: CompContent, name = '') =>   // Đặt lại nội dung precomp `comp` về bản đã nhớ (`compContentOf`): "Quay về preset trước". Một bước hoàn tác.
function handEdited(d: Doc): boolean   // Chỉnh tay (kiểu nốt hoặc bố cục) có bị mất nếu đổi sang phong cách khác không? Dùng để hiện thông báo nhỏ sau…
function initialDoc(videoStyle: string, saved: { style?: Partial<{ base: Partial<NoteStyle>; tracks: Record<string, Partial<NoteStyle>> }>; keyboard?: Partial<KeyboardStyle> } = {}): Doc   // Tài liệu ban đầu từ thiết lập đã lưu (localStorage): phong cách video, kiểu nốt, ghi đè theo track, bàn phím …
```

#### `apps/web/src/lib/compLens.ts`

Khung nhìn của một precomp cho Editor (D-69, T-112). Editor luôn làm việc trên một Doc "như scene gốc": ở timeline gốc là chính Doc; khi mở một

```text
const refKey = (comp: string | null, id: string) =>   // Khoá mốc ↺ đầy đủ của widget `id` trong comp `comp` (null = gốc).
const compAt = (d: Doc, path: CompPath) =>   // Comp đang mở ở cuối đường dẫn (null = gốc hoặc đường dẫn không còn hợp lệ).
function viewDoc(d: Doc, path: CompPath): Doc   // Doc như Editor thấy khi mở `path`. `path = []` → chính `d`.
function putView(d: Doc, path: CompPath, v: Doc): Doc   // Ghi khung nhìn đã sửa về Doc thật.
function liftCmd(cmd: Cmd | null, path: CompPath): Cmd | null   // Lệnh dựng trên khung nhìn của `path` → lệnh trên Doc thật. Khoá gộp mang theo đường dẫn (kéo cùng ô ở hai com…
function pianoPathAt(scene: SceneDocument, t: number): string[]   // Đường dẫn tới Piano Roll mà thẻ Xem trước chỉnh nhanh (D-69): Piano Roll ở gốc thì `[]`; không có thì precomp…
```

#### `apps/web/src/lib/contextMenu.ts`

Menu chuột phải cho lớp (T-138): hai phép nhận biết thuần, dùng chung cho Timeline lớp và khung video.

```text
const isContextClick = (e: { button?: number; ctrlKey?: boolean }, mac = isMac()) =>   // macOS: Ctrl + nút trái là bấm phải (mở menu), không phải thao tác chọn. ⌘ mới là bật/tắt vùng chọn.
const isMenuKey = (e: { key: string; shiftKey: boolean; ctrlKey: boolean; metaKey: boolean; altKey: boolean }) =>   // Phím Menu hoặc Shift+F10 (trên macOS trình duyệt không tự phát `contextmenu` cho hai phím này).
```

#### `apps/web/src/lib/csp.ts`

Chính sách CSP của ứng dụng (NFR-SEC-03 + NFR-SEC-06). Chèn vào index.html lúc build bằng plugin trong vite.config.ts.

```text
const CSP_DIRECTIVES
const CSP
```

#### `apps/web/src/lib/device.ts`

Phát hiện thiết bị chưa được hỗ trợ (điện thoại, máy tính bảng) để hiện thẻ cảnh báo vàng. Phần thuần: tín hiệu đưa vào, không đọc `window` ở đây.

```text
interface DeviceSignals
const HANDHELD_MAX_WIDTH   // Màn hình cảm ứng hẹp hơn mức này (px) mà không khai báo UA di động (ví dụ trình mô phỏng chỉ đổi cỡ) vẫn coi …
function isUnsupportedDevice(s: DeviceSignals): boolean
function readDeviceSignals(): DeviceSignals
```

#### `apps/web/src/lib/dexieBackend.ts`

Lớp mỏng bọc Dexie cho Backend lưu phiên (T-10). Chỉ nạp động qua lazyDexieBackend (workspaceStore.ts) để tách khỏi gói đầu (T-102).

```text
function dexieBackend(dbName?: string): Backend
```

#### `apps/web/src/lib/docSnapshot.ts`

Tài liệu (Doc) ⇄ JSON để lưu phiên và Project Pack (T-10). Nạp lại luôn kiểm: scene qua `sanitizeScene`, id track phải có trong dự án,

```text
interface WorkspaceJson
const toWorkspaceJson = (d: Doc, tempoDraft?: TempoDraft | null) =>
interface Applied
function applyWorkspace(base: Doc, sceneRaw: unknown, wsRaw: unknown, trackIds: string[]): Applied   // Dựng Doc từ JSON đã lưu. `base` cho các giá trị mặc định (store hiện tại); `trackIds` là track của dự án vừa …
```

#### `apps/web/src/lib/easeCurve.ts`

Logic thuần của đồ thị đường cong trong Animation Inspector (DESIGN.md "Animation Inspector"): cubic-bezier tương đương của các

```text
type Bezier
const LINEAR
const DEFAULT_BEZIER   // Điểm xuất phát khi người dùng bắt đầu kéo tay nắm từ một đường cong không có bezier tương đương (elastic, bou…
const EASE_BEZIER   // Cubic-bezier tương đương (gần đúng) của các easing Penner có thể biểu diễn bằng một bezier (easings.net).
const EASE_OPTIONS   // Danh sách easing có tên dùng chung (ô Đường cong của Animation Inspector và nhóm Dựng sẵn của Thư viện easing…
const easeOfName = (n: string) =>   // EaseSpec của một mục trong EASE_OPTIONS: `linear` = chưa đặt (undefined), còn lại đúng tên.
const Y_RANGE   // Giới hạn tay nắm: x trong [0, 1] (bắt buộc để đường cong là hàm của thời gian), y trong [-1, 2] (cho phép vượ…
const clampBezier = (b: readonly number[]) =>
function bezierOf(ease: EaseSpec | undefined): Bezier | null   // Bezier của một easing: chưa đặt = đều; tên có trong bảng; `{cubicBezier}`. Không biểu diễn được (elastic, bou…
const easeName = (ease: EaseSpec | undefined) =>   // Tên để hiện trong ô chọn: tên easing, `hold`, hoặc `custom` (bezier riêng và mọi dạng đối tượng khác).
const sameEase = (a: EaseSpec | undefined, b: EaseSpec | undefined) =>   // Hai easing giống nhau (so sánh theo nội dung).
const LINEAR_HANDLES   // Bezier hiển thị của đường đều: hai tay cầm nằm trên đường chéo ở 1/3 và 2/3 (cùng đường với [0, 0, 1, 1], như…
interface DisplayBezier   // Bezier để vẽ tay cầm của một easing. `approx`: xấp xỉ (easing không phải bezier, đã fit bình phương tối thiểu…
function fitBezier(ease: EaseSpec | undefined, n = 32): Bezier   // Cubic-bezier gần nhất của một easing bất kỳ (bình phương tối thiểu trên `n` + 1 mẫu): chọn điểm xuất phát tốt…
function displayBezier(ease: EaseSpec | undefined): DisplayBezier | null   // Bezier để vẽ tay cầm của một easing (dùng chung cho Graph Editor và Animation Inspector): chưa đặt/linear → L…
function easeSamples(ease: EaseSpec | undefined, n = 64): [number, number][]   // Lấy mẫu đường cong thật (đúng hàm Render Core dùng), n + 1 điểm [x, y] trên [0, 1].
function graphRange(samples: readonly [number, number][], bez: Bezier | null): [number, number]   // Miền trục y của đồ thị: luôn chứa [0, 1], nới theo đường cong và tay nắm, thêm lề 8%.
function common<T>(xs: readonly T[], eq: (a: T, b: T) => boolean = (a, b) => a === b): T | 'mixed' | undefined   // Giá trị chung của nhiều phần tử: giống nhau hết → giá trị đó; khác nhau → 'mixed'; rỗng → undefined.
```

#### `apps/web/src/lib/editorGeometry.ts`

Hình học thuần cho Editor (T-68, SRS REQ-GRAPHICS-02/03, REQ-UI 5.3 Edit Mode). Toạ độ là pt của khung thiết kế.

```text
type Handle
const HANDLES
const MIN_SIZE   // Cỡ nhỏ nhất khi kéo tay nắm (pt). Ô nhập số vẫn cho xuống 1 pt như lược đồ preset.
function toCanvas(l: L, qx: number, qy: number): [number, number]   // Điểm trong widget (toạ độ widget) → điểm trên khung.
function resizeLayout(start: L, handle: Handle, p: { x: number; y: number }, o: { shift?: boolean; alt?: boolean } = {}): L   // Đổi cỡ bằng tay nắm. `p`: con trỏ trên khung. Cạnh/góc đối diện đứng yên (theo hướng của chính widget, kể cả …
interface ResizeSnap
function snapResize(start: L, handle: Handle, p: { x: number; y: number }, mods: { shift?: boolean; alt?: boolean }, o: ResizeSnap):    // Đổi cỡ có bắt dính (REQ-GRAPHICS-02): tay nắm đang kéo hút vào mép/tâm khung video và cạnh/tâm widget khác tr…
interface SharedEdge   // Cạnh chung (D-79): hai widget không xoay trong vùng chọn có cạnh chạm nhau (lệch ≤ `tol` pt, đoạn chạm dài > …
function sharedEdges(items: readonly { id: string; layout: WidgetLayout }[], tol = 1): SharedEdge[]
function resizeShared(axis: 'x' | 'y', a: L, b: L, target: number):    // Kéo cạnh chung tới `target`: bên trước đổi cỡ, bên sau dời mép và đổi cỡ; mỗi bên còn ít nhất MIN_SIZE. Trả p…
function snapEdge(axis: 'x' | 'y', pos: number, span: [number, number], o: Pick<ResizeSnap, 'others' | 'canvas' | 'grid' | 'guides' | 'threshold' | 'off'>):    // Hút vị trí cạnh chung vào mép và tâm khung video (nửa khung), mép/tâm các widget khác, rồi lưới. `guides` tắt…
function setAnchor(l: L, anchor: { x: number; y: number }): L   // Đổi điểm neo mà widget không nhảy chỗ trên khung.
function pointerAngle(pivot: [number, number], p: { x: number; y: number }): number   // Góc (độ) của con trỏ quanh tâm xoay; 0° = hướng lên (tay nắm xoay nằm phía trên khung).
function hitTest<W extends { id: string; zIndex: number; visible: boolean; layout: L }>(widgets: readonly W[], p: { x: number; y: number }, locked: ReadonlySet<string> = new Set()): W | null   // Widget trên cùng (zIndex lớn nhất, cùng zIndex thì đứng sau trong tài liệu) chứa điểm `p`; bỏ widget ẩn hoặc …
const round = (l: L) =>
function outsideFrame(l: WidgetLayout, W: number, H: number): boolean   // Widget nằm hẳn ngoài khung (khung bao đã xoay không giao với khung): video sẽ không thấy nó.
function intoFrame(l: WidgetLayout, W: number, H: number):    // Dời widget ít nhất có thể để khung bao của nó nằm trong khung (lớn hơn khung thì canh mép trái/trên).
type AlignMode   // ── căn chỉnh và chia đều (T-68) ──
function alignLayouts(items: { id: string; layout: WidgetLayout }[], mode: AlignMode, frame: { width: number; height: number }): Record<string,   // Căn theo khung bao (đã xoay) của từng widget. Nhiều widget: căn theo khung bao chung của vùng chọn; một widge…
function distributeLayouts(items: { id: string; layout: WidgetLayout }[], axis: 'x' | 'y'): Record<string,   // Chia đều khoảng trống giữa các widget theo trục (cần ≥ 3): hai widget ngoài cùng đứng yên, các widget giữa dờ…
function marqueeHits(widgets: readonly { id: string; visible: boolean; layout: WidgetLayout }[], r: { x: number; y: number; width: number; height: number }, locked: ReadonlySet<string>): string[]   // Widget hiện, không khoá, có khung bao (đã xoay) giao với khung chọn.
const hasCanvasFrame = (w: { type: string; properties: unknown }) =>   // Widget có khung chọn trên khung hình không? Hạt "Tại nốt, chỗ chạm vạch phát" sinh ra từ Piano Roll chứ không…
function scaledLayout(l: WidgetLayout, s: number): WidgetLayout   // Khung đang thấy của widget có `scale` (hệ số, 1 = nguyên cỡ): co giãn quanh điểm neo, như Render Core vẽ (ren…
function unscalePatch(shown: WidgetLayout, patch: Partial<WidgetLayout>, s: number): Partial<WidgetLayout>   // Đổi một thay đổi làm trên khung đang thấy (`shown` = scaledLayout(gốc, s)) về bố cục gốc. Chỉ trả các trường …
```

#### `apps/web/src/lib/exportClient.ts`

Client của Export Worker (T-09): một lần xuất = một Worker; huỷ = gửi cancel rồi chờ Worker báo, quá hạn thì terminate.

```text
interface ExportWorkerLike
type ExportResult
class ExportError extends Error
  constructor(message: string, code: 'ERR_EXPORT_FAILED' | 'ERR_EXPORT_STALLED' = 'ERR_EXPORT_FAILED')
interface ExportHandle
function startExport( job: ExportJob, makeWorker: () => ExportWorkerLike, opts: { file?: FileTarget; dir?: DirTarget; onProgress?: (p: ProgressInfo, stats?: ExportStats, thumb?: ImageBitmap) => void; cancelGraceMs?: number; /** Ngưỡng watchdog (mặc định FRAME_LIMITS); `false` = tắt. */ watchdog?: Partial<WatchdogLimits> | false } = {}, ): ExportHandle
```

#### `apps/web/src/lib/exportDiagnostics.ts`

Kiểm tra máy cho người thử (Spike 1, T-09): dò hỗ trợ codec và THỬ MÃ HOÁ THẬT vài khung/vài giây, vì `isConfigSupported` có thể

```text
interface ProbeLine
interface EnvInfo
function formatReport(env: EnvInfo, lines: ProbeLine[], appVersion: string): string
async function runDiagnostics(appVersion: string): Promise<string>
```

#### `apps/web/src/lib/exportEngine.ts`

T-09: vòng xuất khung hình (Technical Design §7.1). Không biết gì về WebCodecs/Mediabunny/canvas: nhận `draw`, `video`, `audio`

```text
class ExportCancelled extends Error
  constructor()
interface VideoSink
interface AudioSink
interface AudioInput
interface EngineOptions
async function runExport(o: EngineOptions): Promise<number>   // Với khung k: nếu k rơi đúng đầu một khối 1 s thì đẩy khối âm thanh tương ứng trước (âm thanh dẫn trước 1 s để…
```

#### `apps/web/src/lib/exportLock.ts`

Mỗi lần chỉ một tab xuất video (Web Locks). Hai tab xuất cùng lúc tranh nhau bộ mã hoá (mỗi tab chậm đi nhiều) và nếu cùng

```text
const EXPORT_LOCK   // Mỗi lần chỉ một tab xuất video (Web Locks). Hai tab xuất cùng lúc tranh nhau bộ mã hoá (mỗi tab chậm đi nhiều…
interface ExportLock
function tryExportLock(): Promise<ExportLock | null>   // Lấy khoá nếu chưa tab nào giữ; `null` nếu tab khác đang xuất. Gọi `release()` khi xong (mọi đường: xong, lỗi,…
async function isExportBusy(): Promise<boolean>   // Có tab nào (kể cả tab này) đang giữ khoá xuất không; dùng để báo sớm trong hộp thoại. Không có Web Locks → fa…
```

#### `apps/web/src/lib/exportOutput.ts`

T-09: adapter Mediabunny (MuxerAdapter, Technical Design §7.2, REQ-EXPORT-04). Chỉ chạy được trong trình duyệt có WebCodecs;

```text
interface OutputConfig
interface ExportOutput
function createExportOutput(cfg: OutputConfig): ExportOutput
```

#### `apps/web/src/lib/exportPlan.ts`

T-09 (phần lõi thuần, chạy được không cần trình duyệt): kế hoạch xuất video theo SRS REQ-EXPORT-00/01/02/05/06 và

```text
const MAX_EDGE   // ---------- Kích thước (REQ-EXPORT-00) ----------
const MIN_SHORT_EDGE
const FPS_CHOICES
type Fps
type ResolutionClass
type SizeNote
interface Size
function sizeForClass(aspectW: number, aspectH: number, cls: ResolutionClass): Size   // Lớp độ phân giải theo cạnh ngắn: cạnh dài = round(cạnh ngắn × tỉ lệ) rồi làm chẵn (lên); > 4096 thì thu nhỏ đ…
function sizeFromCustom(w: number, h: number): Size | null   // Kích thước tuỳ ý (D-26): số lẻ làm tròn xuống chẵn, cạnh ngắn ≥ 128, cạnh dài > 4096 thì thu nhỏ đồng tỉ lệ. …
function parseAspect(text: string): [number, number] | null   // Đọc tỉ lệ `W:H`, `W/H` hoặc số thập phân (`21:9`, `2.39:1`, `1.91`) thành [rộng, cao].
const TAIL_SECONDS   // ---------- Thời lượng, khung hình (REQ-EXPORT-00/01) ----------
function exportDuration(opts: { projectSec: number; audioSec?: number; range?: { start: number; end: number } }):    // Cả bài: max(dự án, âm thanh) + 2 s. Đoạn Start→End: đúng độ dài đoạn.
function normalizeRange(r: { start: number; end: number }, total: number, minSec = 0):    // Đoạn xuất Start→End do người dùng nhập (D-10, KPI-05), kẹp trong [0, total] (total = độ dài khi xuất cả bài).…
function exportBaseName(base: string, o: { width: number; height: number; fps: number; range?: { start: number; end: number } | null }): string   // Tên tệp xuất (không đuôi), chốt trước khi render (D-26): `tên_1920x1080_30fps`, thêm `_0m45s-1m45s` khi xuất …
function fitRect(designW: number, designH: number, width: number, height: number):    // Đặt khung video (tỉ lệ `designW:designH`) vào kích thước xuất `width × height` khi hai tỉ lệ khác nhau (kích …
const heightForWidth = (w: number, designW: number, designH: number) =>   // Cao theo rộng (hoặc ngược lại) khi "giữ tỉ lệ khung video".
const widthForHeight = (h: number, designW: number, designH: number) =>
const frameCount = (duration: number, fps: number) =>   // N = ceil(Duration × FPS); sai số nhị phân không được làm thừa một khung (0,1 s × 30 = 3,0000000000000004).
const frameTime = (start: number, k: number, fps: number) =>
const frameTimestampUs = (k: number, fps: number) =>
const frameDurationUs = (fps: number) =>
const isKeyFrame = (k: number, fps: number) =>   // Khung khoá mỗi 2 giây.
type Quality   // ---------- Bitrate và dung lượng (REQ-EXPORT-00) ----------
const QUALITY_FACTOR
const AUDIO_BITRATE
const RAM_WARN_BYTES
function videoBitrate(width: number, height: number, quality: Quality): number
function estimateBytes(opts: { bitrate: number; duration: number; hasAudio: boolean }): number
function h264Candidates(width: number, height: number, fps: number): string[]   // Chuỗi codec avc1 cần thử, từ profile cao xuống thấp; trong mỗi profile bắt đầu từ level nhỏ nhất đủ dùng rồi …
type ContainerId   // ---------- Định dạng và codec (REQ-EXPORT-06) ----------
type VideoId
type AudioId
const CONTAINERS   // Thứ tự hiển thị.
const CONTAINER_LABEL
const CONTAINER_EXT
const CONTAINER_MIME
const VIDEO_LABEL
const AUDIO_LABEL
const CONTAINER_CODECS   // Tổ hợp phổ biến, chạy được ở các trình phát/phần mềm dựng thông dụng (không phải mọi tổ hợp Mediabunny ghi đư…
const AUTO_VIDEO_ORDER   // Chế độ Cơ bản: video thử lần lượt (HEVC không tự chọn: nhiều trình duyệt không phát được); video nào đi với đ…
const AAC_CODEC
const OPUS_CODEC
const VP9_CODEC
const VP8_CODEC
interface CodecProbe
type TierNotice   // `NO_AUDIO_ENCODER`: dự án có âm thanh nhưng không codec nào của định dạng này mã hoá được. `AUDIO_FALLBACK`: …
interface CodecChoice
interface Support   // Máy này mã hoá được gì: chuỗi codec đã dò cho từng loại video, và tập codec âm thanh.
async function detectSupport( probe: CodecProbe, cfg: { width: number; height: number; fps: number; bitrate: number; sampleRate?: number; channels?: number }, ): Promise<Support>   // Dò hỗ trợ thật của máy cho mọi codec (một lần mỗi cấu hình kích thước/fps). `isConfigSupported` ném lỗi coi n…
function optionsFor(container: ContainerId, sup: Support):    // Các lựa chọn hợp lệ cho một định dạng: chỉ codec vừa hợp định dạng vừa được máy hỗ trợ (cho hai ô thả xuống p…
const usableContainers = (sup: Support) =>   // Định dạng có ít nhất một codec video dùng được (ô Định dạng chỉ liệt kê những định dạng này).
function autoChoice(sup: Support, hasAudio: boolean): CodecChoice | null   // Chế độ Cơ bản, theo thứ tự ưu tiên: H.264 + AAC (MP4); thiếu AAC thì hạ dần trong cùng MP4 (MP3, Opus, FLAC) …
interface Selection
function normalizeSelection(sel: Selection, sup: Support, hasAudio: boolean): Selection | null   // Đưa lựa chọn về trạng thái hợp lệ: đổi định dạng thì giữ codec cũ nếu còn hợp, không thì lấy codec đầu danh s…
function manualChoice(sup: Support, sel: Selection, hasAudio: boolean): CodecChoice | null   // Chế độ Nâng cao: đổi lựa chọn đã chuẩn hoá thành `CodecChoice`.
async function chooseCodec( probe: CodecProbe, cfg: { width: number; height: number; fps: number; bitrate: number; hasAudio: boolean; sampleRate?: number; channels?: number }, ): Promise<CodecChoice | null>   // Tương thích: dò rồi chọn tự động (chế độ Cơ bản).
interface PreflightInput   // ---------- Pre-flight tổng hợp (REQ-EXPORT-00) ----------
type PreflightWarning
interface Preflight
function preflight(i: PreflightInput): Preflight
const QUEUE_HIGH   // ---------- Kiểm soát dòng chảy (REQ-EXPORT-02) ----------
const QUEUE_LOW
function createBackpressure(high = QUEUE_HIGH, low = QUEUE_LOW)   // Trễ hai ngưỡng: > 8 thì dừng sinh khung, chỉ chạy lại khi ≤ 2. Một bộ cho video, một bộ cho audio.
interface ProgressInfo   // ---------- Tiến độ và ETR (REQ-EXPORT-05) ----------
function createProgress(total: number, videoFps: number, windowMs = 5000)   // Trung bình trượt theo cửa sổ `windowMs`: ổn định hơn tốc độ tức thời nên ETR không nhảy.
function reservePacketCounts(o: { duration: number; fps: number; audio?: { codec: AudioId; sampleRate: number } }):    // Trần số gói cho `fastStart: 'reserve'` của Mediabunny (muxer dành chỗ ở đầu tệp cho hộp moov rồi ghi nó vào đ…
function fastStartPlan(o: { toFile: boolean; duration: number; fps: number; audio?: { codec: AudioId; sampleRate: number } }):    // Chọn chế độ fast-start cho MP4/MOV: ghi thẳng tệp (có thể quay lại ghi đầu tệp) và có trần số gói → 'reserve'…
const AUDIO_BLOCK_SECONDS   // ---------- Khối âm thanh 1 giây (Technical Design §7.1, REQ-EXPORT-03) ----------
function audioBlocks(duration: number, sampleRate: number, blockSec = AUDIO_BLOCK_SECONDS): Array<   // Số mẫu và vị trí (mẫu, tính từ đầu khoảng xuất) của từng khối. Khối cuối ngắn hơn nếu khoảng không chia hết.
function renderAudioBlock( channels: readonly Float32Array[], sampleRate: number, rangeStart: number, offsetMs: number, block: { start: number; length: number }, ): Float32Array[]   // Dựng một khối PCM cho khoảng xuất bắt đầu ở `rangeStart` (giây dự án): đoạn thiếu là im lặng, đoạn thừa bị cắ…
function audibleSeconds(rangeStart: number, duration: number, offsetMs: number, bufferDuration: number): number   // Tổng thời lượng có tiếng thật trong khoảng xuất (để pre-flight báo "không có âm thanh trong đoạn này").
function sliceAudioForRange( channels: readonly Float32Array[], sampleRate: number, rangeStart: number, duration: number, offsetMs: number, ):    // Cắt phần AudioBuffer mà khoảng xuất thật sự dùng, để chuyển sang Worker (không gửi cả bài). Trả bản sao theo …
```

#### `apps/web/src/lib/exportProtocol.ts`

T-09: thông điệp giữa giao diện và Export Worker (Technical Design §7.1, REQ-EXPORT-07).

```text
interface ExportJob
interface FileTarget   // Tay cầm tệp từ showSaveFilePicker: clone được sang Worker (FileSystemWritableFileStream thì KHÔNG, Chrome ném…
type ExportIn
type ExportOut
```

#### `apps/web/src/lib/exportStats.ts`

Thống kê khi xuất cho ngăn "Chi tiết kỹ thuật" và báo cáo chẩn đoán (T-09). Thuần, không biết gì về trình duyệt: Worker bấm giờ rồi

```text
interface ExportStats
interface ExportReport   // Báo cáo cuối lần xuất: số liệu cuối + đường cong thời gian vẽ theo khung để thấy xu hướng (không chỉ trung bì…
const STATS_WINDOW
const SLOWING_MIN_FRAME   // Chậm dần: từ khung 300, vẽ gấp ≥ 3 lần lúc đầu và hơn lúc đầu ≥ 6 ms (tránh báo nhầm khi cảnh đầu quá nhẹ).
const isSlowing = (frame: number, first: number | null, now: number) =>
function createStats(window = STATS_WINDOW)
function downsample(points: ReadonlyArray<readonly [number, number]>, max = 24): Array<[number, number]>   // Rút gọn xuống tối đa `max` điểm đều nhau (giữ điểm đầu và cuối), làm tròn 0,1 ms.
function formatExportReport(r: ExportReport, env: { userAgent: string; cores: number | null; appVersion: string }): string   // Đoạn văn bản ngắn để người thử dán vào GitHub Issue: không có tên tệp hay nội dung dự án.
```

#### `apps/web/src/lib/exportWorker.ts`

Tạo Export Worker qua chính sách Trusted Types (NFR-SEC-06), như audioWorkers.ts.

```text
const makeExportWorker = () =>
```

#### `apps/web/src/lib/exprAssist.ts`

Trình soạn biểu thức (T-29, EXPRESSIONS §3): phần thuần của tô màu, gợi ý tự hoàn thành, vị trí lỗi, kiểm vòng `layer.*` và "Bake" (biểu thức →

```text
type HlKind   // Lớp tô màu của một khoảng: thêm phân loại tên (hàm có sẵn, biến, hằng, biến `let`, `layer.*`) trên kết quả tá…
interface HlSpan
function localNames(src: string): string[]   // Tên biến khai báo bằng `let` trong mã nguồn.
function highlight(src: string): HlSpan[]
function errorRange(src: string, pos: number): [number, number]   // Khoảng ký tự cần gạch chân cho lỗi ở `pos`: token chứa (hoặc bắt đầu tại) pos; cuối nguồn → [độ dài, độ dài] …
type SuggestKind   // ───────────── gợi ý ─────────────
interface Suggestion
interface LayerChoice
function wordAt(src: string, caret: number):    // Từ đang gõ tại con trỏ (chữ, số, _, dấu chấm). Trong chuỗi của `ease`/`oscillate`/`loop` → `enumOf` = tên hàm…
function suggestions(prefix: string, opts: { src?: string; layers?: readonly LayerChoice[]; max?: number; enumOf?: string } = {}): Suggestion[]   // Gợi ý cho tiền tố `prefix` (≤ `max` mục): khớp đầu trước, rồi khớp giữa; `layer.` gợi ý tên lớp rồi thuộc tín…
function applySuggestion(src: string, word: { start: number; end: number; closed?: boolean }, s: Suggestion):    // Chèn gợi ý vào chỗ từ đang gõ. Hàm: thêm "(" (nếu chưa có) và đặt con trỏ sau nó.
function layerChoices(widgets: readonly WidgetSpec[], selfId: string, nameOf?: (w: WidgetSpec) => string): LayerChoice[]   // Các lớp gọi được bằng `layer.<key>` (trừ chính widget đang sửa): tên lớp nếu có, không thì id.
function wouldCycle(scene: SceneDocument, widgetId: string, path: string, src: string): boolean   // Biểu thức `src` đặt ở (widgetId, path) có tạo vòng phụ thuộc `layer.*` trong scene đang xem không.
interface BakeOptions   // ───────────── Bake: biểu thức → keyframe ─────────────
const DEFAULT_BAKE
const MAX_BAKE_SAMPLES   // Số mẫu tối đa (khoảng 37 phút ở 30 khung/giây): bài dài hơn thì thưa mẫu ra.
interface BakeSample
function bakeTimes(o: BakeOptions, duration: number, tempoMap: readonly TempoPoint[]):    // Các thời điểm lấy mẫu trong [0, duration], tất định.
interface BakeResult
function bakeKeys(kind: AnimKind, samples: readonly BakeSample[], tolerancePct: number): BakeResult | null   // Mẫu → keyframe (nội suy thẳng; bật/tắt: chỉ chỗ đổi). Bỏ keyframe thừa trong ngưỡng; vượt MAX_ANIM_KEYS thì n…
function bakeExpression(kind: AnimKind, sample: (t: number) => KeyValue | undefined, o: BakeOptions, duration: number, tempoMap: readonly TempoPoint[]): BakeResult | null   // Bake trọn một đường dẫn: lấy mẫu bằng `sample(t)` (animationSampler của Render Core) rồi bakeKeys.
```

#### `apps/web/src/lib/exprGuard.ts`

T-30: tắt riêng biểu thức lỗi, CHỈ TRONG PHIÊN (không sửa tài liệu/preset). Render Core không ném khi biểu thức lỗi: nó dùng giá trị tĩnh của thuộc tính và

```text
interface DisabledExpr   // Một biểu thức đã tắt: `expr` là chuỗi lúc bị tắt (đổi chuỗi thì không còn khớp = bật lại).
type DisabledExprs
const NO_DISABLED
const exprKey = (widgetId: string, path: string) =>   // Khoá theo id đã trải phẳng của gốc (id lớp COMP lồng nhau nối bằng COMP_SEP), đúng như `derived.onExprIssue` …
function recordExprIssues(prev: DisabledExprs, issues: readonly ExprIssue[], scene: SceneDocument): DisabledExprs   // Ghi các báo lỗi mới (id theo scene gốc đã trải phẳng). Chỉ nhận biểu thức còn có trong scene; không có gì mới…
function liveDisabled(disabled: DisabledExprs, scene: SceneDocument): DisabledExprs   // Phần danh sách còn hiệu lực với scene hiện tại (biểu thức còn đó và chưa bị sửa).
function withoutDisabledExprs(scene: SceneDocument, disabled: DisabledExprs, prefix = ''): SceneDocument   // Scene để VẼ: biểu thức đã tắt bị gỡ khỏi `animate` nên thuộc tính lấy giá trị tĩnh (đúng như Render Core làm …
```

#### `apps/web/src/lib/externalMidi.ts`

REQ-UI-08: tóm tắt tình trạng file .mid ngoài mà dự án Reaper tham chiếu. Hàm thuần; cách so tên lấy từ parser

```text
interface ExternalMidiInfo
function summarizeExternalMidi(referenced: string[], provided: string[], missing: string[], key: (n: string) => string): ExternalMidiInfo
function mergeExtras<T extends { name: string }>(old: T[], added: T[]): T[]   // Gộp tệp phụ mới vào tệp phụ cũ; trùng tên thì tệp mới thay tệp cũ.
function missingMidiLevel(info: ExternalMidiInfo | undefined, failed: boolean): 'error' | 'warning' | null   // Có cần hiện bảng "thiếu file .mid" không, và mức độ (lỗi: không có nốt nào; cảnh báo: chỉ vài track trống).
```

#### `apps/web/src/lib/flip.ts`

Hàng trượt khi đổi thứ tự (FLIP: First, Last, Invert, Play), phần thuần. Hook React ở lib/useFlip.ts.

```text
const FLIP_MS   // Thời gian trượt (ms): hợp đồng Datamatics cho đổi trạng thái tức thì hoặc ≤ 90 ms (T-160), như mũi tên gấp/mở…
const FLIP_EASING   // Đường trượt đều, không easing mềm (Datamatics).
function flipDeltas(before: ReadonlyMap<string, number>, after: ReadonlyMap<string, number>): Map<string, number>   // Độ dời cần bù cho từng hàng: vị trí cũ trừ vị trí mới (px). Bỏ hàng mới xuất hiện (không có vị trí cũ), hàng …
const flipFrames = (dy: number) =>   // Khung hình của hoạt hình trượt một hàng: từ chỗ cũ (dịch `dy` px) về chỗ mới.
```

#### `apps/web/src/lib/fonts.ts`

Nạp phông cho khung video ở Preview (TECHNICAL-DESIGN 5.7): FontFace + document.fonts, tự host cùng origin (CSP font-src 'self').

```text
const loadBundledFont = (spec: FontFaceSpec) =>   // Nạp một mặt phông (một lần cho mỗi tệp, kể cả khi gọi lại). Lỗi được quên để lần sau thử lại.
type FontsStatus
function useFontsStatus(scene: SceneDocument, loader: FontLoader = loadBundledFont): FontsStatus   // Trạng thái phông của scene: scene không có chữ thì luôn sẵn sàng.
```

#### `apps/web/src/lib/frameSize.ts`

Cỡ khung kiểu After Effects (Composition Settings): danh sách cỡ dựng sẵn, khoá tỉ lệ, đổi ngang/dọc, tỉ lệ rút gọn.

```text
const FRAME_MIN
const FRAME_MAX
const FRAME_PRESETS   // Cỡ dựng sẵn của hộp chọn "Cỡ". `label` là khoá i18n phần mô tả (đi sau "rộng × cao").
const matchFramePreset = (w: number, h: number) =>   // Mã Preset khớp đúng cỡ; không khớp cái nào thì 'custom'.
function frameRatioLabel(w: number, h: number): string   // Tỉ lệ rút gọn, vd. 1920×1080 → "16:9". Tỉ lệ lẻ (số hạng > 32, vd. 1366×768) thì ghi dạng thập phân "1.78:1".
function lockedFrameSize(w: number, h: number, edge: 'w' | 'h', value: number): [number, number]   // Đổi một cạnh (`edge`) sang `value` và giữ tỉ lệ hiện tại (w/h). Cạnh còn lại làm tròn; nếu vượt 256–4096 thì …
const swapFrameSize = (w: number, h: number) =>   // Đổi ngang/dọc: hoán rộng và cao (kẹp 256–4096 cho chắc).
```

#### `apps/web/src/lib/frameWatchdog.ts`

T-30 (AD-14): watchdog THEO THỜI GIAN THẬT cho khung vẽ quá hạn. Cố ý nằm ở apps/web, KHÔNG ở render-core: Render Core phải tất định (không đồng hồ);

```text
const FRAME_LIMITS   // T-30 (AD-14): watchdog THEO THỜI GIAN THẬT cho khung vẽ quá hạn. Cố ý nằm ở apps/web, KHÔNG ở render-core: Re…
type WatchdogLimits
type WatchdogCode   // Mã lỗi của watchdog; dịch theo mã ở locales (errors.*).
const isFrameOverdue = (elapsedMs: number, limit = FRAME_LIMITS.previewMs) =>   // Một lần vẽ khung đã quá hạn Xem trước? (hàm thuần cho test)
type StallPhase
interface StallMonitor
function createStallMonitor( onStall: (phase: StallPhase, ms: number) => void, limits: Pick<WatchdogLimits, 'exportStallMs' | 'exportStartMs' | 'exportFinalizeMs'> = FRAME_LIMITS, timers: { set(fn: () => void, ms: number): unknown; clear(h: unknown): void } = { set: (fn, ms) => setTimeout(fn, ms), clear: (h) => clearTimeout(h as ReturnType<typeof setTimeout>) }, ): StallMonitor   // Đồng hồ canh Worker xuất, chạy ở luồng chính (Worker treo thì không tự báo được). Hết hạn một pha mà không có…
```

#### `apps/web/src/lib/graphEditor.ts`

Logic thuần của Graph Editor cơ bản (T-33, ANIMATION-CATALOG §3, DESIGN.md "Graph Editor"): lấy mẫu đồ thị giá trị và đồ thị tốc độ,

```text
type GraphMode   // Chế độ đồ thị: giá trị theo thời gian, hoặc tốc độ (độ lớn đạo hàm, đơn vị/giây).
const MIN_INFLUENCE   // Ảnh hưởng nhỏ nhất (%) để tay cầm không chồng lên keyframe (đường cong vẫn là hàm của thời gian).
function timeOrder(a: KeyAnimation, tempoMap: readonly TempoPoint[]):    // Chỉ số keyframe theo thứ tự thời gian (mốc hỏng bỏ ra ngoài).
const graphable = (a: KeyAnimation | null | undefined) =>   // Đồ thị đọc được: chỉ thuộc tính số hoặc góc, có ít nhất 1 keyframe. Màu thì không có trục giá trị.
function sampleGraph(a: KeyAnimation, tempoMap: readonly TempoPoint[], t0: number, t1: number, n: number, mode: GraphMode): [number, number][]   // Lấy mẫu đều trên [t0, t1] (n + 1 điểm): giá trị hoặc tốc độ đúng như Render Core tính.
function valueRange(samples: readonly [number, number][], extra: readonly number[] = [], zeroBased = false): [number, number]   // Khung nhìn trục giá trị: chứa mọi mẫu và mọi điểm thêm (tay cầm), lề 10%; khoảng rỗng → ±1 quanh giá trị.
function niceTicks(lo: number, hi: number, target = 5): number[]   // Vạch chia "đẹp" cho trục giá trị: bước 1/2/5 × 10^k sao cho có khoảng `target` vạch.
function snapValue(v: number, tickStep: number, tol: number):    // Bắt dính giá trị tròn: bước vạch chia của trục và nửa bước; trong `tol` (đơn vị giá trị) thì bắt.
const tickStep = (ticks: readonly number[]) =>   // Bước vạch chia của một dãy vạch (0 nếu ít hơn 2 vạch).
interface Segment   // Một đoạn A → B (theo thứ tự thời gian): chỉ số trong `keys`, thời điểm, giá trị.
function segments(a: KeyAnimation, tempoMap: readonly TempoPoint[]): Segment[]
function segmentBezier(a: KeyAnimation, s: Segment): Bezier | null   // Đoạn có bezier chỉnh được: đi "đều" (không giữ, không cong mượt tự động) và easing biểu diễn được bằng bezier.
function segmentHandles(a: KeyAnimation, s: Segment): DisplayBezier | null   // Tay cầm hiển thị của đoạn (Graph Editor và Animation Inspector dùng chung `displayBezier`): đoạn đều có hai t…
function startSlope(bz: Bezier): number   // Độ dốc chuẩn hoá ở đầu/cuối bezier (1 = như đi đều). Tay cầm trùng keyframe (x = 0) thì độ dốc do tay cầm kia…
function endSlope(bz: Bezier): number
interface KeyVelocity   // Vận tốc và ảnh hưởng của một keyframe (đơn vị/giây, 0..1). `null` = phía đó không có đoạn hoặc đoạn không chỉ…
function keyVelocity(a: KeyAnimation, tempoMap: readonly TempoPoint[], keyIndex: number): KeyVelocity
function bezierWith(bz: Bezier, s: Segment, side: 'out' | 'in', vel: number | null, inf: number | null): Bezier   // Bezier của đoạn khi đặt vận tốc/ảnh hưởng ở một đầu. Đoạn không đổi giá trị (dv = 0) thì vận tốc khác 0 không…
function setVelocity(a: KeyAnimation, tempoMap: readonly TempoPoint[], keyIndex: number, side: 'in' | 'out', vel: number | null, inf: number | null): KeyAnimation   // Đặt vận tốc/ảnh hưởng vào hoặc ra của keyframe `keyIndex` (giá trị `null` = giữ nguyên). Đoạn đang giữ/cong m…
function setSegmentBezier(a: KeyAnimation, s: Segment, bz: Bezier): KeyAnimation   // Gán bezier cho đoạn (easing ở keyframe cuối; keyframe đầu đi "đều").
function handlePoints(s: Segment, bz: Bezier): [[number, number], [number, number]]   // Toạ độ (giây, giá trị) của hai tay cầm của đoạn trên đồ thị giá trị.
function bezierFromHandle(bz: Bezier, s: Segment, which: 0 | 1, t: number, v: number): Bezier   // Tay cầm kéo tới điểm (giây, giá trị) trên đồ thị giá trị → bezier mới (x kẹp 0..1; y theo dv, kẹp miền Y_RANG…
const easeClipboard
interface SavedEase   // Đường cong người dùng lưu (thư viện easing, ANIMATION-CATALOG §3). Chỉ bezier: hình thu nhỏ và đường cong đún…
const EASE_LIBRARY_KEY
const MAX_SAVED_EASES
function parseEaseLibrary(raw: string | null): SavedEase[]
function addSavedEase(lib: readonly SavedEase[], name: string, bezier: Bezier): SavedEase[]   // Thêm (hoặc thay đường cong cùng tên). Đầy thì bỏ cái cũ nhất.
function nextEaseName(lib: readonly SavedEase[], base: string): string   // Tên mặc định chưa trùng: "Đường cong 1", "Đường cong 2"… (`base` đã dịch).
function applyEase(a: KeyAnimation, tempoMap: readonly TempoPoint[], idx: readonly number[], ease: EaseSpec | undefined): KeyAnimation   // Áp một easing cho các đoạn kết thúc ở keyframe `idx` (dán easing, chọn từ thư viện). Keyframe đầu của đoạn th…
function easeOfKeys(a: KeyAnimation, tempoMap: readonly TempoPoint[], idx: readonly number[]): EaseSpec | 'linear' | 'mixed' | undefined   // Easing chung của các đoạn kết thúc ở `idx` (để sao chép): một giá trị nếu giống nhau, 'mixed' nếu khác, undef…
```

#### `apps/web/src/lib/graphOps.ts`

Thao tác của Graph Editor đầy đủ (T-33 bản 1.1, ANIMATION-CATALOG §3, DESIGN.md "Graph Editor"): chuẩn hoá khung nhìn, nhãn đường cong ở mép

```text
function normRange(samples: readonly [number, number][], extra: readonly number[] = []): [number, number]   // Tầm riêng của một đường cong để co về 0–1: min/max của mẫu và điểm thêm (giá trị keyframe, tay cầm). Đường ph…
const toNorm = (v: number, r: readonly [number, number]) =>
const fromNorm = (n: number, r: readonly [number, number]) =>
function spreadLabels(ys: readonly number[], gap: number, top: number, bottom: number): number[]   // Nhãn ở mép phải: giữ thứ tự theo y, đẩy xa nhau tối thiểu `gap` px và nằm trong [top, bottom]. Trả y mới theo…
function keysInRect(pts: readonly { ref: string; x: number; y: number }[], x0: number, y0: number, x1: number, y1: number): string[]   // Keyframe nằm trong khung chữ nhật (toạ độ màn hình) của khung kéo chọn.
function isAligned(kv: KeyVelocity, tol = 0.02): boolean   // Keyframe "thẳng hàng": có cả hai phía và vận tốc vào ≈ vận tốc ra (sai số tương đối `tol`, tối thiểu 0,001 đơ…
const DEFAULT_INFLUENCE   // Ảnh hưởng mặc định khi tay cầm còn dính vào keyframe (đoạn đều: ảnh hưởng 0, vận tốc không đặt được): 1/3 như…
function flattenKeys(a: KeyAnimation, tempoMap: readonly TempoPoint[], idx: readonly number[]): KeyAnimation   // Flatten: vận tốc vào và ra của các keyframe `idx` = 0 (giữ ảnh hưởng; tay cầm đang dính keyframe thì tách ra …
function alignKeys(a: KeyAnimation, tempoMap: readonly TempoPoint[], idx: readonly number[]): KeyAnimation   // Align: vận tốc vào = ra = trung bình hai phía (giữ ảnh hưởng). Một phía là đoạn không đổi giá trị (không có v…
function followHandle(before: KeyAnimation, after: KeyAnimation, tempoMap: readonly TempoPoint[], key: number, side: 'in' | 'out', broken = false): KeyAnimation   // Tay cầm liên kết: sau khi kéo tay cầm phía `side` của keyframe `key` (`before` → `after`), nếu trước đó keyfr…
function setInterp(a: KeyAnimation, idx: readonly number[], mode: InterpMode): KeyAnimation   // Cách đi (đoạn đi RA khỏi keyframe) cho nhiều keyframe: `linear` bỏ trường `interp`.
function interpOfKeys(a: KeyAnimation, idx: readonly number[]): InterpMode | 'mixed' | undefined   // Cách đi chung của các keyframe `idx`: một giá trị, 'mixed' nếu khác nhau, undefined nếu rỗng.
function scaleFactor(anchor: number, from: number, to: number, minSpan = 1 / 30): number   // Hệ số co giãn khi kéo mép `from` tới `to` quanh mốc `anchor`; kẹp để khoảng không ngắn hơn `minSpan` và không…
function scaleKeys(a: KeyAnimation, idx: readonly number[], anchor: number, factor: number, duration: number, tempoMap: readonly TempoPoint[]):    // Co giãn thời gian các keyframe `idx` quanh `anchor` theo hệ số `factor` (kẹp trong [0, duration]); keyframe g…
function trackAccel(ct: CompiledTrack, t: number): number   // Gia tốc (đơn vị/giây²) tại t: sai phân bậc hai NẰM TRONG đoạn chứa t (không vắt qua keyframe, nơi đạo hàm gãy…
function sampleAccel(a: KeyAnimation, tempoMap: readonly TempoPoint[], t0: number, t1: number, n: number): [number, number][]   // Lấy mẫu gia tốc trên [t0, t1] (n + 1 điểm).
function bakeSpan(clips: readonly { from: number; to: number }[], duration: number): [number, number]   // Khoảng Bake: khoảng hiển thị của lớp (từ đầu thanh sớm nhất tới cuối thanh muộn nhất), không có thanh thì cả …
function bakePath(kind: AnimKind, sample: (t: number) => KeyValue | undefined, span: readonly [number, number], tempoMap: readonly TempoPoint[], tolerancePct = DEFAULT_BAKE.tolerancePct): BakeResult | null   // Bake một đường dẫn: lấy mẫu `sample(t)` (animationSampler của Render Core) mỗi khung 1/30 s trên [from, to] r…
```

#### `apps/web/src/lib/historyLabels.ts`

Nhãn danh sách lịch sử (T-07 bước 2b). Dựng LÚC HIỂN THỊ từ loại lệnh + tham số + giá trị trước/sau, qua locales/,

```text
interface LabelCtx
function describeCommand(cmd: Cmd, c: LabelCtx): string
interface HistoryItem
function historyItems(h: Pick<History<unknown>, 'timeline' | 'position'>, label: (i: number) => string, origin: string): HistoryItem[]   // Dòng danh sách từ dòng thời gian: mới nhất trước, mốc đầu ở cuối.
```

#### `apps/web/src/lib/keyTime.ts`

Đổi mốc keyframe GIỮ LOẠI MỐC (một nơi dùng chung: timeline lớp, Timeline keyframe, Graph Editor). Giây giữ giây; beat/tick/ô nhịp.phách giữ

```text
function retime(at: KeyTime, sec: number, tempoMap: readonly TempoPoint[], grid?: BarGrid): KeyTime   // Mốc mới tại `sec` cùng loại với `at`: giây giữ giây, beat giữ beat, tick giữ tick (làm tròn), ô nhịp.phách gi…
function sortByTime(keys: readonly Key[], tempoMap: readonly TempoPoint[], grid: BarGrid = buildBarGrid(tempoMap as TempoPoint[])): Key[]   // Sắp keyframe theo thời điểm thật (mốc nhạc đổi qua tempo map), ổn định; mốc hỏng xuống cuối.
```

#### `apps/web/src/lib/latencyCalibration.ts`

Hiệu chỉnh độ trễ thiết bị bằng cách gõ theo nhịp (T-82). Hàm thuần: không đọc đồng hồ, không biết Web Audio.

```text
const CAL
const BEAT_SEC
const BAR_SEC
const DEVICE_OFFSET_LIMIT_MS   // Độ lệch thiết bị kẹp trong ±500 ms (cùng mức trần của độ trễ ước lượng ở masterClock.ts).
const clampDeviceOffset = (ms: number) =>
type ClickKind
interface ClickEvent
function buildSchedule(start: number):    // Lịch phát từ giờ `start` (giây): kick ở phách 1, 2; tiếng snare ở phách 3 (mốc đo); phách 4 lặng. Có `warmupB…
function matchTaps(snares: readonly number[], taps: readonly number[]): (number | null)[]   // Với mỗi snare đo, chọn lần gõ gần nó nhất trong cửa sổ và trả độ lệch (ms) = gõ − snare; không có thì null. M…
const median = (xs: readonly number[]) =>
type CalibrationStatus
interface CalibrationResult
function summarize(offsets: readonly (number | null)[]): CalibrationResult
interface DeviceProfile   // Hồ sơ độ trễ của một thiết bị (tai nghe, loa, giao diện âm thanh…). Chỉ có hiệu lực ở Xem trước trên máy này;…
interface DevicePrefs
const MAX_PROFILES
const MAX_PROFILE_NAME
const DEFAULT_DEVICE_PREFS
const normalizeProfileName = (s: string) =>
function sanitizeDevicePrefs(raw: unknown): DevicePrefs   // Đọc tuỳ chọn từ localStorage: bỏ mục sai, tên trùng, quá số lượng; `activeId` không còn hồ sơ thì về null.
const activeOffsetMs = (p: DevicePrefs) =>   // Độ lệch đang áp (ms): của hồ sơ đang chọn, không chọn thì 0 (chỉ dùng độ trễ trình duyệt báo).
function uniqueProfileName(profiles: readonly DeviceProfile[], base: string, exceptId?: string): string   // Tên chưa dùng: `base`, rồi `base 2`, `base 3`… (không phân biệt hoa/thường).
function addProfile(p: DevicePrefs, name: string, offsetMs: number, id: string): DevicePrefs | null   // Thêm hồ sơ (tên được làm duy nhất); đầy thì trả null. Hồ sơ mới thành hồ sơ đang chọn.
const updateProfile = (p: DevicePrefs, id: string, patch: Partial<Pick<DeviceProfile, 'name' | 'offsetMs'>>) =>
const removeProfile = (p: DevicePrefs, id: string) =>
const PROFILE_FORMAT   // ── tệp JSON của một hồ sơ (chia sẻ giữa máy) ──
const MAX_PROFILE_FILE_BYTES
const serializeProfile = (p: Pick<DeviceProfile, 'name' | 'offsetMs'>) =>
type ProfileParse
function parseProfile(text: string): ProfileParse   // Đọc tệp hồ sơ: kiểm cỡ TRƯỚC khi parse, JSON.parse (không eval), kiểm định dạng/phiên bản/giá trị; không đọc …
```

#### `apps/web/src/lib/layerKeys.ts`

Keyframe của NHIỀU lớp trên timeline lớp (tầng 1, T-23, D-64 bản 1.1; DESIGN.md "Timeline lớp"): dòng thuộc tính đang animate của mỗi lớp,

```text
const layerKeyRef = (id: string, ref: string) =>   // Keyframe xuyên lớp: `<id lớp>\t<đường dẫn>#<chỉ số>` (id lớp không chứa ký tự tab).
function parseLayerKeyRef(s: string): 
function byLayer(refs: Iterable<string>): Map<string, string[]>   // Nhóm vùng chọn theo lớp: id lớp → khoá `đường dẫn#chỉ số` (giữ thứ tự gặp).
interface AnimLine   // Một dòng thuộc tính đang animate của lớp: keyframe (hình thoi), hoặc thanh liền khi là Theo nhạc (`bind`) hay…
function animLines(w: Pick<WidgetSpec, 'type' | 'animate'>, tempoMap: readonly TempoPoint[]): AnimLine[]   // Dòng đang animate của một lớp, theo thứ tự của Timeline keyframe (Biến đổi trước, rồi nhóm thuộc tính).
const hasAnim = (w: Pick<WidgetSpec, 'animate'>) =>   // Có hoạt hình nào không (keyframe, binding hay biểu thức): hàng lớp có nút mở rộng.
function summaryTimes(w: Pick<WidgetSpec, 'animate'>, tempoMap: readonly TempoPoint[]): number[]   // Mọi thời điểm có keyframe của lớp (đã sắp; cách nhau ≤ SAME_TIME tính là một): keyframe tóm tắt trên thanh kh…
type LayerEdits   // Thay đổi hoạt hình theo lớp (một lệnh editWidgetAnimation cho mọi lớp: một bước hoàn tác).
function refTimes(widgets: readonly WidgetSpec[], refs: readonly string[], tempoMap: readonly TempoPoint[]): number[]   // Giây của các keyframe đang chọn (mốc hỏng: NaN).
function liveRefs(widgets: readonly WidgetSpec[], refs: readonly string[], skip: ReadonlySet<string> = new Set()): string[]   // Chỉ giữ keyframe còn tồn tại (sau hoàn tác, xoá thuộc tính…) và thuộc lớp không bị khoá (`skip`).
function shiftLayerKeys(widgets: readonly WidgetSpec[], refs: readonly string[], dt: number, duration: number, tempoMap: readonly TempoPoint[]):    // Dời mọi keyframe `refs` (nhiều lớp) thêm `dt` giây: kẹp chung để không keyframe nào ra ngoài [0, duration], g…
function removeLayerKeys(widgets: readonly WidgetSpec[], refs: readonly string[]): LayerEdits   // Xoá mọi keyframe `refs`; hoạt hình hết keyframe thì bỏ hẳn (`null`).
interface KeyLine   // Một dòng có keyframe trên màn hình (để chọn bằng khung): lớp, toạ độ dọc [top, top + height) và các hình thoi.
function keysInRect(lines: readonly KeyLine[], y0: number, y1: number, t0: number, t1: number): string[]   // Keyframe nằm trong khung (toạ độ dọc [y0, y1], thời gian [t0, t1]) trên mọi dòng của mọi lớp.
interface LayerClip   // Bản sao keyframe của nhiều lớp: mỗi lớp một nhóm (`off` = giây lệch của nhóm so với keyframe sớm nhất), kèm b…
function copyLayerKeys(widgets: readonly WidgetSpec[], refs: readonly string[], tempoMap: readonly TempoPoint[]): LayerClip | null   // Sao chép keyframe `refs` của nhiều lớp. Rỗng → null.
function pasteLayerKeys(widgets: readonly WidgetSpec[], clip: LayerClip | KeyClip, targets: readonly string[], t: number, duration: number, skip: ReadonlySet<string> = new Set(), time: PasteTime = {}):    // Dán tại `t`. Bản sao nhiều lớp (vừa sao chép ở tầng 1) dán về đúng lớp nguồn, giữ khoảng cách giữa các lớp; b…
const layerClipboard
```

#### `apps/web/src/lib/layerName.ts`

Đổi tên lớp (widget) trong danh sách Lớp: chuẩn hoá, kiểm độ dài và trùng tên. Hàm thuần.

```text
type LayerNameCheck
function checkLayerName(raw: string, id: string, ids: readonly string[], display: (id: string) => string): LayerNameCheck   // Kiểm tên mới cho lớp `id`. `display(id)` là tên đang hiển thị của một lớp (tên riêng hoặc tên theo loại). Trố…
```

#### `apps/web/src/lib/layerTimeline.ts`

Timeline lớp (tầng 1, D-69, T-112): mỗi lớp (widget) là một hàng, mỗi khoảng hiển thị là một thanh. Phép thuần trên danh sách widget của khung

```text
const MIN_CLIP   // Thanh ngắn nhất (giây): một khung hình ở 30 fps.
interface Clip   // Một thanh trên hàng của lớp: khoảng thứ `i` của khoảng hiển thị; `to` đã thay `null` (tới hết bài) bằng `dura…
function clipsOf(w: Pick<WidgetSpec, 'visibility'>, duration: number): Clip[]
const clipAt = (w: Pick<WidgetSpec, 'visibility'>, t: number, duration: number) =>   // Thanh chứa `t` (đầu thanh tính, cuối thanh không), hoặc -1.
function pickLayers(rows: readonly string[], selected: readonly string[], anchor: string | null, id: string, mod: { shift: boolean; toggle: boolean }):    // Chọn lớp bằng một lần bấm ở Timeline lớp, như trình quản lý tệp. `rows` là id theo thứ tự hàng đang hiển thị,…
function moveLayers(widgets: readonly WidgetSpec[], ids: readonly string[], dt: number, tempoMap: readonly TempoPoint[]):    // Dời thanh của các lớp `ids` thêm `dt` giây (keyframe mốc giây và comp con dời theo). Kẹp để không mốc nào san…
function trimLayer(w: WidgetSpec, i: number, edge: 'in' | 'out', t: number, duration: number): WidgetSpec   // Cắt mép thanh `i` của lớp: `in` = đầu thanh, `out` = cuối thanh, tới thời điểm `t` (keyframe đứng yên). Kẹp t…
function splitLayer(scene: SceneDocument, id: string, t: number, duration: number):    // Tách lớp `id` tại `t` (Ctrl+K, kiểu After Effects): lớp gốc giữ phần trước `t`, bản sao (id mới, ngay trên lớ…
function precompose(scene: SceneDocument, ids: readonly string[], frame: TimeMap, compId: string, name: string):    // Gom các lớp `ids` thành một precomp (Ctrl+G). `frame` = phép đổi thời gian của comp đang mở sang thời gian to…
function newCompName(scene: SceneDocument, base: string, layerNames: readonly string[]): string   // Tên precomp mới không trùng tên lớp nào trong khung nhìn và tên comp nào: "<gốc> <n>".
function clipEdges(widgets: readonly WidgetSpec[], skip: ReadonlySet<string>, duration: number): number[]   // Ranh giới để bắt dính khi kéo thanh: đầu/cuối mọi thanh khác (không thuộc các lớp đang kéo).
const canAddRange = (w: WidgetSpec) =>   // Còn thêm được khoảng hiển thị không (MAX_RANGES).
function lengthTargets(widgets: readonly WidgetSpec[], skip: ReadonlySet<string>, duration: number, anchor: number, edge: 'in' | 'out'):    // Đích bắt dính theo **độ dài** khi cắt mép (D-69): mép đang kéo dính vào chỗ làm thanh dài bằng một thanh khác…
function trimMany(widgets: readonly WidgetSpec[], ids: readonly string[], primary: { id: string; clip: number }, edge: 'in' | 'out', t: number, duration: number): WidgetSpec[]   // Cắt mép nhiều lớp cùng lúc: lớp `primary` cắt thanh `clip` tới `t`; mọi lớp khác trong `ids` dời cùng mép đó …
function setFade(w: WidgetSpec, which: 'in' | 'out', sec: number, duration: number): WidgetSpec   // Đặt thời gian hiện dần (`in`) hoặc ẩn dần (`out`) của lớp, giây; kẹp 0..MAX_FADE và không dài hơn thanh ngắn …
function uncompose(scene: SceneDocument, layerId: string, duration: number):    // Gỡ precomp (ngược của gom): thay lớp COMP `layerId` bằng các lớp bên trong comp của nó, đúng chỗ trong thứ tự…
function markersToPhases(markers: readonly { name: string; timeSeconds: number }[], duration: number): Phase[]   // Phase từ marker của dự án (T-52, REQ-GRAPHICS-14): mỗi marker một phase cùng tên, bắt đầu tại thời điểm của m…
const SCENE_OVERLAP_MAX   // Chồng ngắn ở chỗ chuyển cảnh: phần chồng dưới một nửa thanh ngắn hơn thì vẫn coi là hai cảnh nối nhau (không …
function sceneGroup(layers: readonly WidgetSpec[], duration: number): string[]   // Nhóm "Cảnh": các lớp precomp (COMP) của khung nhìn đang mở mà mỗi lớp phủ dưới 90 % bài và nối nhau theo thời…
function sceneBands(layers: readonly WidgetSpec[], ids: readonly string[], duration: number): Record<string, 'top' | 'bottom'>   // Nửa hàng của từng thành viên hàng Cảnh: lớp chồng với lớp khác ở chỗ chuyển cảnh nằm xen kẽ nửa trên / nửa dư…
function splitAtTimes(scene: SceneDocument, ids: readonly string[], times: readonly number[], duration: number):    // Cắt mỗi lớp trong `ids` tại mọi mốc của `times` nằm hẳn trong một thanh của nó, bằng chính `splitLayer` của C…
const previewAtTime = (span: { from: number; to: number } | null, t: number) =>   // Xem thử khi rê ô phong cách: thời điểm vẽ khung. Có cảnh đích mà vạch phát `t` ở ngoài khoảng của nó thì giữa…
interface GridStep   // Bước của lưới nhạc cho "Cắt mỗi…": `n` phách hoặc `n` ô nhịp.
function gridTimes(tempoMap: readonly TempoPoint[], duration: number, step: GridStep): number[]   // Mốc lưới (giây) trong [0, duration] theo tempo/nhịp của bài: mỗi `n` phách (đếm từ phách đầu bài) hoặc mỗi `n…
function phaseSpans(phases: readonly Phase[], duration: number):    // Phase của danh sách (đã sắp theo `start`) kèm cuối của nó (đầu phase sau, hoặc cuối bài).
function insertPhase(phases: readonly Phase[], name: string, from: number, to: number, duration: number, tail: string): Phase[] | null   // Chèn phase mới [from, to) vào danh sách: mốc `name` tại `from` (mốc trùng chỗ được đổi tên), bỏ các mốc nằm h…
function sceneLayerFor(widgets: readonly WidgetSpec[], from: number, to: number, duration: number): string | null   // Lớp precomp duy nhất ở `widgets` có một thanh khớp đúng [from, to) (±1 ms): phase đã có cảnh thì áp vào đó th…
```

#### `apps/web/src/lib/library.ts`

Tầng dữ liệu của màn Thư viện cộng đồng (T-25, AD-15). KHÔNG có giao diện (giao diện: components/LibraryPanel.tsx).

```text
const LIBRARY_INDEX_FORMAT
const LIBRARY_CACHE_NAME   // Tên Cache API có phiên bản: đổi định dạng đệm thì tăng số, bản cũ bị xoá bằng `purgeOldLibraryCaches`.
const LIBRARY_KINDS
type LibraryKind
const INSTALLABLE_KINDS   // Loại `installLibraryEntry` cài được (scene → Phong cách video, easing → thư viện easing, kiểu nốt chỉ nhớ sty…
const APPLY_KINDS
const SESSION_ASSET_KINDS
const TRUST_LEVELS   // Mức tin cậy (AD-15, EXPRESSIONS §6.1) trong index: ví dụ chính thức / đã duyệt (có người duyệt) / cộng đồng. …
type TrustLevel
const LIBRARY_PREVIEW_MAX_BYTES   // Ảnh xem trước cạnh preset (`<slug>.preview.png`, build-index): PNG ≤ 256 KiB như preview.png trong gói (T-31).
const LIBRARY_LIMITS
interface LibraryEntry
interface LibraryProblem   // Cảnh báo/lỗi có mã; giao diện dịch theo `warn.<code>` / `errors.<code>` kèm `details`.
class LibraryError extends Error
  constructor(code: string, message: string, details?: Record<string, unknown>)
function isSafeLibraryPath(p: unknown): p is string   // Đường dẫn an toàn: tương đối, chỉ dưới presets/ hoặc assets/, không "..", ".", gạch ngược, ký tự điều khiển, …
function parseLibraryIndex(json: unknown):    // Trả mục hợp lệ + cảnh báo `WARN_LIBRARY_*` cho từng mục bị bỏ; ném `LibraryError` (ERR_LIBRARY_*) khi cả tệp …
interface LibraryResponse   // ───── Phụ thuộc truyền vào ─────
interface LibraryCache   // Đệm đơn giản theo khoá chuỗi; `cacheFromCacheStorage` nối với Cache API thật.
interface LibraryDeps
function cacheFromCacheStorage(caches: Pick<CacheStorage, 'open'>, name = LIBRARY_CACHE_NAME): LibraryCache
async function purgeOldLibraryCaches(caches: Pick<CacheStorage, 'keys' | 'delete'>): Promise<void>   // Xoá đệm thư viện của phiên bản cũ (gọi khi khởi động).
async function sha256Hex(bytes: Uint8Array, c: LibraryDeps['crypto'] = globalThis.crypto): Promise<string>
type LibraryStatus   // ───── Tải danh mục ─────
interface LibraryCatalog
async function loadLibraryIndex(deps: LibraryDeps): Promise<LibraryCatalog>   // Tải index.json cùng origin; lỗi mạng/HTTP/index hỏng thì dùng bản đệm gần nhất (status 'offline'); không có đ…
async function fetchLibraryEntry(entry: LibraryEntry, deps: LibraryDeps): Promise<Uint8Array>   // Tải tệp của mục, kiểm cỡ và SHA-256 TRƯỚC khi trả; sai băm → ERR_LIBRARY_HASH_MISMATCH và không trả dữ liệu. …
function previewEntry(e: LibraryEntry): LibraryEntry | null   // Mục giả cho ảnh xem trước của một mục, để tải qua fetchLibraryEntry (cùng kiểm đường dẫn, cỡ, SHA-256, đệm). …
function libraryPayload(entry: LibraryEntry, bytes: Uint8Array): PresetPayload   // Nội dung của mục JSON không phải scene (kiểu nốt, easing, hạt, chuyển động nốt): đúng bộ đọc của gói .dawviz-…
function libraryAssetName(entry: LibraryEntry): string   // Tên tệp khi đưa phông/ảnh nền vào tài nguyên phiên: tên mục (thành họ phông, xem fontFamilyFor) + đuôi của tệ…
const libraryAssetId = (entry: Pick<LibraryEntry, 'sha256'>) =>   // Id tài nguyên phiên của một mục phông/ảnh nền: cùng nội dung = cùng id (sessionAssets: `sha256:<hex>`).
interface InstalledItem   // ───── Trạng thái cài ─────
const loadInstalled = () =>
const saveInstalled = (items: readonly InstalledItem[]) =>
function pruneInstalled(installed: readonly InstalledItem[], userPresetIds: ReadonlySet<string>, easeNames?: ReadonlySet<string>): readonly InstalledItem[]   // Bỏ mục scene đã cài mà preset của nó không còn trong "Phong cách video" (người dùng đã xoá ở đó), và easing đ…
type LibraryEntryState
function libraryEntryState(entry: LibraryEntry, installed: readonly InstalledItem[], sessionAssetIds?: ReadonlySet<string>): LibraryEntryState   // Thu hồi thắng mọi trạng thái; cùng path khác băm = có bản mới; cùng path cùng băm = đã cài. Phông/ảnh nền: đã…
function installedRevocations(entries: readonly LibraryEntry[], installed: readonly InstalledItem[]): LibraryProblem[]   // Mục đã cài mà index nay thu hồi: giao diện cảnh báo (không tự gỡ, không xoá dự án của người dùng). Dùng mã WA…
interface LibraryStore   // Kho đọc/ghi trạng thái; mặc định là prefs + userPresets (cùng đường nạp như "Mở preset"/gói .dawviz-preset.zi…
const loadEases = () =>
const saveEases = (items: SavedEase[]) =>
const defaultLibraryStore
interface LibraryState
function applyLibraryInstall(entry: LibraryEntry, bytes: Uint8Array, state: LibraryState, now: Date): LibraryState &   // Phần thuần: áp một mục đã kiểm băm vào trạng thái. Cài lại (bản mới) thay mục cũ tại chỗ, giữ id preset để ô …
function applyLibraryUninstall(path: string, state: LibraryState): LibraryState &   // Phần thuần: gỡ mục đã cài; scene thì xoá khỏi userPresets (không đụng preset người dùng tự tạo). Mục chưa cài…
async function installLibraryEntry(entry: LibraryEntry, deps: LibraryDeps, store: LibraryStore = defaultLibraryStore, now: () => Date = () => new Date()): Promise<LibraryState &   // Tải + kiểm băm + cài + lưu. Trả trạng thái mới để giao diện cập nhật state ngay, không cần tải lại trang.
function uninstallLibraryEntry(path: string, store: LibraryStore = defaultLibraryStore): LibraryState &
```

#### `apps/web/src/lib/masterClock.ts`

Toán đồng hồ chủ (T-08, Technical Design §6.2.2). Hàm thuần, không biết Web Audio, không đọc đồng hồ thật.

```text
interface Anchor
interface LoopRange
interface Reading
const MIN_LOOP_SECONDS   // Vòng lặp chỉ có nghĩa khi đủ dài (tránh vòng lặp vô hạn / lên lịch dày đặc).
const validLoop = (l: LoopRange | null | undefined, duration: number) =>
const normalizeStart = (t0: number, duration: number, loop: LoopRange | null) =>   // Điểm bắt đầu hợp lệ: ở/sau cuối vòng lặp thì vào từ đầu vòng.
function readClock(a: Anchor, s: number, duration: number, loop: LoopRange | null): Reading   // Thời gian dự án tại giờ nguồn `s`. Có vòng lặp thì quay lại đầu vòng khi qua cuối; không thì dừng ở `duration…
const rebase = (a: Anchor, sNow: number, duration: number, loop: LoopRange | null, sNew: number) =>   // Neo lại tại đúng t đang đọc: hình không nhảy; `sNew` là giờ nguồn của mốc neo mới.
interface OutputStamp   // ── giờ nghe được trên trục AudioContext ──
interface CtxSample
const MAX_LATENCY
function deviceLatency(c: Pick<CtxSample, 'baseLatency' | 'outputLatency'>): number   // Độ trễ ước lượng (giây): baseLatency + outputLatency; thiếu thì coi là 0; kẹp [0; 0,5]. Chỉ lấy mẫu khi neo, …
const validStamp = (s: OutputStamp | null | undefined) =>
function heardContextTime(c: CtxSample, frameMs: number, latency: number): number   // Giờ (trên trục AudioContext) của mẫu đang được NGHE tại khung vẽ `frameMs` (performance.now, mili giây). Có g…
```

#### `apps/web/src/lib/notation/buildNotation.ts`

Dựng bản nhạc cho một widget Bản nhạc: nốt của các track được gán → lượng tử (Render Core) → engrave (VexFlow) → NotationLayout.

```text
re-export { notationKey, type NotationNote, type NotationEngraveProps, type NotationRequest } from './key.ts'
function tickToSecFn(tempoMap: readonly TempoPoint[], ppq = 960): (tick: number) => number   // Giây của một tick theo tempoMap (đoạn tempo hằng, như parser).
const OFFGRID_RATIO   // Ngưỡng cảnh báo: dưới 30% nốt đúng lưới = có lẽ chơi tự do không theo nhịp (cần bản nhạc có tempo map).
const KEY_CONFIDENCE_MIN
interface UserMusicFont   // Phông SMuFL người dùng đã đọc và đăng ký trong Worker (userFont.ts): họ phông và số glyph phải lấy từ Bravura.
function buildNotation(req: NotationRequest, user?: UserMusicFont): NotationLayout   // `user`: phông người dùng (chỉ dùng khi `props.musicFont` = USER). USER mà không có phông (tài nguyên chưa nạp…
```

#### `apps/web/src/lib/notation/engrave.ts`

Engraver Bản nhạc (D-63, Technical Design §5.11): ScoreModel (đã lượng tử) → VexFlow → NotationLayout (dữ liệu thuần).

```text
type MusicFont
const MUSIC_FONTS   // Chồng phông (nhạc, dự phòng, chữ): glyph thiếu ở phông chính lấy từ Bravura (Gonville không có số liên ba, nố…
interface EngraveOptions
function engrave(model: ScoreModel, o: EngraveOptions): NotationLayout
```

#### `apps/web/src/lib/notation/glyphTable.ts`

Đo chữ và tra glyph cho engraver Bản nhạc bằng bảng sinh sẵn (notationFonts.generated.ts): không FontFace, không DOM,

```text
interface ParsedFont
function parseCssFont(css: string): ParsedFont   // Chuỗi CSS font kiểu "italic bold 30pt Bravura,Academico".
function pickGlyph(families: readonly string[], cp: number):    // Phông đầu tiên trong danh sách có glyph cho ký tự (như trình duyệt dò dự phòng); cuối cùng là Academico.
interface PlacedGlyph
function layoutText(css: string, text: string, x0: number, y0: number, missing?: Set<number>): PlacedGlyph[]   // Bố trí chữ: mỗi ký tự một glyph, cách nhau theo advance (không kerning: đo và vẽ cùng một luật). `missing` đế…
function measureText(css: string, text: string)   // measureText tương đương Canvas 2D.
function measureCanvas()   // Canvas giả cho VexFlow `Element.setTextMeasurementCanvas`.
function glyphPath(font: string, cp: number): PathData   // Đường viền glyph (đơn vị em, y xuống dưới) từ bảng (nghìn em).
```

#### `apps/web/src/lib/notation/key.ts`

Khoá đệm và kiểu yêu cầu dựng bản nhạc: module NHẸ (không import VexFlow) để luồng chính dùng được mà không kéo engraver vào bundle chính.

```text
interface NotationNote
type NotationEngraveProps
interface NotationRequest   // `font`: byte của phông SMuFL người dùng (khi `props.musicFont` = USER và tài nguyên đã nạp); Worker đọc một l…
function notationFontId(p: Pick<NotationProps, 'musicFont' | 'musicFontAsset'>, ids: ReadonlySet<string> | undefined): string   // Id phông người dùng sẽ gửi cho Worker (T-94): chỉ khi widget chọn USER và tài nguyên đã có trong phiên; '' = …
function notationKey(projectKey: string, trackIdx: readonly number[], props: NotationProps): string   // Khoá đệm của một bản dựng: thuộc tính ảnh hưởng bản dựng + tập track + định danh dự án.
```

#### `apps/web/src/lib/notation/notationClient.ts`

Client dựng bản nhạc: một Worker dùng lại, yêu cầu theo khoá (notationKey), bộ đệm nhỏ theo khoá. Worker tiêm vào để test.

```text
interface NotationWorkerLike
const NOTATION_CACHE_SIZE
function createNotationClient(makeWorker: () => NotationWorkerLike)
```

#### `apps/web/src/lib/notation/notationFonts.generated.ts`

SINH TỰ ĐỘNG bởi scripts/gen-notation-fonts.mjs: đừng sửa tay. 377 glyph.

```text
type GlyphRec   // SINH TỰ ĐỘNG bởi scripts/gen-notation-fonts.mjs: đừng sửa tay. 377 glyph. Đơn vị: nghìn em. Mỗi glyph: [advan…
interface FontRec
const NOTATION_FONTS
```

#### `apps/web/src/lib/notation/notationWorker.ts`

Worker dựng bản nhạc qua chính sách Trusted Types (NFR-SEC-06), như audioWorkers.ts.

```text
const notationClient
```

#### `apps/web/src/lib/notation/recordingContext.ts`

RenderContext của VexFlow ghi lại lệnh vẽ thành NotationItem (dữ liệu thuần), gắn mỗi phần tử với "chủ" là nốt đang vẽ.

```text
class RecordingContext extends RenderContext
  pushFrame(el: Element)
  popFrame()
  clear()
  setFillStyle(s: string)
  setBackgroundFillStyle()
  setStrokeStyle(s: string)
  setShadowColor()
  setShadowBlur()
  setLineWidth(w: number)
  setLineCap(c: CanvasLineCap)
  setLineDash()
  scale()
  resize()
  set fillStyle(s: string | CanvasGradient | CanvasPattern)
  get fillStyle()
  set strokeStyle(s: string | CanvasGradient | CanvasPattern)
  get strokeStyle()
  setFont(f?: string | FontInfoLike, size?: string | number, weight?: string | number, style?: string)
  getFont()
  save()
  restore()
  beginPath()
  moveTo(x: number, y: number)
  lineTo(x: number, y: number)
  bezierCurveTo(a: number, b: number, c: number, d: number, x: number, y: number)
  quadraticCurveTo(a: number, b: number, x: number, y: number)
  arc(x: number, y: number, r: number, a0: number, a1: number, ccw: boolean)
  closePath()
  rect(x: number, y: number, w: number, h: number)
  fill()
  stroke()
  fillRect(x: number, y: number, w: number, h: number)
  clearRect()
  pointerRect()
  fillText(text: string, x: number, y: number)
  measureText(text: string)
  openGroup()
  closeGroup()
  openRotation()
  closeRotation()
  add()
function patchElementFrames(): void   // Bọc Element.drawWithStyle để biết phần tử nào đang vẽ (gán chủ nốt cho dấu hoá, chấm, cờ…). Gọi một lần.
function drawFramed(ctx: RecordingContext, el: Element & { setContext(c: RenderContext): unknown; draw(): unknown }): void   // Vẽ một phần tử được gọi draw() trực tiếp (khuông, đường nối khuông) trong khung của nó.
```

#### `apps/web/src/lib/notation/sceneNotation.ts`

Yêu cầu dựng bản nhạc cho mọi widget Bản nhạc của một scene (D-63): dùng chung cho khung xem trước (useNotation) và ảnh xem trước

```text
function notationRequestFor(w: WidgetSpec<NotationProps>, ast: UnifiedProjectAST, index: TimelineIndex):    // Yêu cầu dựng cho một widget (thuần: test được).
interface NotationJob
interface NotationFonts   // Phông người dùng của phiên (T-94): id tài nguyên phông đã nạp và cách lấy byte (gửi cho Worker khi widget chọ…
function notationJobs(flat: SceneDocument, ast: UnifiedProjectAST, index: TimelineIndex, projectId: string, fontIds?: ReadonlySet<string>): NotationJob[]   // Việc dựng của mọi widget Bản nhạc trong scene `flat` (đã trải precomp). Khoá = (dự án + tempo, tập track, thu…
const sceneHasNotation = (scene: SceneDocument) =>   // Scene (kể cả precomp) có widget Bản nhạc đang hiện không: có thì ảnh xem trước cần bản dựng mới thấy bản nhạc.
type NotationGetter   // Hàm lấy bản dựng theo khoá (notationClient.get: Worker, bộ đệm theo khoá). Tiêm vào để test.
const runNotationJob = (j: NotationJob, get: NotationGetter, fonts?: NotationFonts) =>   // Gửi một việc cho getter, kèm byte phông người dùng nếu việc cần (T-94).
async function loadSceneNotation(scene: SceneDocument, ast: UnifiedProjectAST, index: TimelineIndex, projectId: string, get: NotationGetter, fonts?: NotationFonts): Promise<Map<string, NotationLayout>>   // Dựng (hoặc lấy từ bộ đệm của getter) bản nhạc cho mọi widget Bản nhạc của scene; widget dựng lỗi thì bỏ qua (…
```

#### `apps/web/src/lib/notation/useNotation.ts`

Hook dựng bản nhạc cho mọi widget Bản nhạc của scene (D-63). Dựng lại chỉ khi đổi thứ ảnh hưởng bản dựng

```text
re-export { notationRequestFor, type NotationFonts } from './sceneNotation.ts'
interface NotationState
const NotationStatusContext   // Trạng thái dựng cho mục Thiết lập của widget Bản nhạc (đang viết, lỗi, số trang, cảnh báo).
function useNotation(scene: SceneDocument, ast: UnifiedProjectAST | null, index: TimelineIndex | null, projectId: string, fonts?: NotationFonts): NotationState
```

#### `apps/web/src/lib/notation/userFont.ts`

Phông SMuFL của người dùng cho widget Bản nhạc (T-94, SPIKE-4 §8): đọc đường viền glyph từ tệp phông trong tài nguyên phiên (T-21)

```text
type UserFontErrorCode
class UserFontError extends Error
  constructor(code: UserFontErrorCode, message: string, details?: Record<string, unknown>)
const SMUFL_REQUIRED   // Glyph SMuFL tối thiểu để vẽ một bản nhạc: đầu nốt đen/trắng/tròn, khoá Sol/Fa, lặng đen, thăng, giáng, cờ móc…
const smuflCodepoints = () =>   // Mã glyph nhạc mà engraver có thể vẽ: đúng tập con của Bravura trong bảng sinh sẵn.
const userFontFamily = (assetId: string) =>   // Họ phông nội bộ của một tài nguyên (`sha256:<hex>` → `User-<16 hex>`).
interface FontkitLike   // Phần của fontkit mà hàm cần (tiêm vào để test không phụ thuộc cách nạp).
interface UserFontResult
function readUserFont(fk: FontkitLike, assetId: string, bytes: Uint8Array): UserFontResult   // Đọc tệp phông và đổi sang bảng glyph (nghìn em, y xuống dưới, như scripts/gen-notation-fonts.mjs). Ném UserFo…
function registerUserFont(r: UserFontResult): void   // Đăng ký phông vào bảng glyph (engraver đo và vẽ bằng bảng này). Gọi lại với cùng họ thì ghi đè.
```

#### `apps/web/src/lib/noteTransitionEdit.ts`

Phần thuần của trình dựng chuyển động nốt (T-18): sửa một ô của một pha (kẹp theo miền) và khung xem trước một nốt lặp.

```text
function setPhaseNumber(c: CustomNoteTransition, phase: CustomPhaseName, key: CustomChannel | 'ms', v: number): CustomNoteTransition   // Đổi một ô số của một pha; giá trị không hữu hạn bị bỏ, ngoài miền thì kẹp. Trả bản mới (không sửa bản vào).
function setPhaseEase(c: CustomNoteTransition, phase: CustomPhaseName, ease: CustomNoteTransition['enter']['ease']): CustomNoteTransition
interface PreviewFrame
const previewLoop = (c: CustomNoteTransition) =>   // Chu kỳ lặp (giây) của xem trước với dữ liệu này.
function previewFrame(c: CustomNoteTransition, time: number): PreviewFrame   // Khung xem trước tại `time` giây (lặp theo previewLoop). Thuần và tất định theo (dữ liệu, time).
```

#### `apps/web/src/lib/numberInput.ts`

Đọc và bước giá trị cho ô nhập số dùng chung (REQ-UI-15). Hàm thuần, không phụ thuộc DOM; không dùng eval/Function.

```text
interface NumberSpec
type ParseResult
function parseNumberInput(text: string, current: number, spec: NumberSpec = {}): ParseResult   // Đọc chuỗi người dùng nhập; `current` dùng cho dạng tương đối `+=`/`-=`/`*=`/`/=`.
function nudge(value: number, dir: 1 | -1, spec: NumberSpec = {}, mods: { shift?: boolean; alt?: boolean } = {}): number   // Bước bằng phím: dir = +1/-1; Shift ×10, Alt ×0,1. Kết quả làm tròn theo bước để tránh 0.30000000000000004.
const SCRUB_SPAN_PX   // Bề rộng (px) kéo để đi hết phạm vi mềm: phạm vi 0–1 bước 0,05 thì cứ ~10 px một bước.
function scrubValue(start: number, px: number, spec: NumberSpec = {}, range?: [number, number], mods: { shift?: boolean; alt?: boolean } = {}): number   // Giá trị khi kéo trên ô (scrub): `px` là quãng con trỏ đã đi tính từ lúc bắt đầu (dương = tăng). Có `range` (p…
function formatNumber(value: number, step = 1): string   // Hiển thị giá trị trong ô: số chữ số thập phân theo bước.
```

#### `apps/web/src/lib/optionLayout.ts`

Quy tắc bày một nhóm lựa chọn (2026-12-03, sửa chữ bị tràn ở ô lựa chọn): hàm thuần, không DOM; `OptionField` đo rồi gọi các hàm này.

```text
const SEG_MAX   // Nhóm nút chọn tối đa bấy nhiêu lựa chọn; nhiều hơn thì luôn là ô thả xuống.
const SELECT_INLINE_REM   // Bề rộng tối đa của ô thả xuống đứng cạnh nhãn (9,5 rem, như lưới dòng thông số).
type OptionMode
function optionMode(count: number, natural: number, avail: number): OptionMode   // Kiểu bày nhóm lựa chọn. `natural`: bề rộng nhóm nút khi mọi nhãn nằm trên một dòng và các ô rộng bằng nhau (s…
function inlineSelectWidth(rowWidth: number, rem = 16): number   // Bề rộng ô thả xuống khi đứng cạnh nhãn: lưới `1fr · 1.5rem · minmax(0, 9.5rem)`, khoảng cách 0,5 rem, nhãn gi…
function selectStacked(longestText: number, chrome: number, rowWidth: number, rem = 16): boolean   // Ô thả xuống có phải xếp nhãn lên trên không: nhãn lựa chọn dài nhất cộng phần đệm và mũi tên (`chrome`) không…
function optionHintKey(prefix: string, value: string | number): string   // Khoá i18n của dòng giải thích một lựa chọn: `web.ws.ptShape.` + `BOKEH` → `web.ws.hint.ptShape.BOKEH`; tiền t…
```

#### `apps/web/src/lib/packPreview.ts`

Ảnh xem trước của gói preset (T-31) ở phía ứng dụng web: Render Core vẽ (renderPackPreview) lên canvas rồi mã hoá PNG.

```text
interface PackPreviewSource   // Dữ liệu dự án đang mở để vẽ ảnh của loại scene (khung thật của bài). Thiếu thì dùng bài mẫu của Render Core.
function previewInput(p: PresetPayload):    // Loại + dữ liệu đưa vào Render Core cho một nội dung gói.
function packPreviewDataUrl(payload: PresetPayload, src: PackPreviewSource = {}): string | undefined   // Data URL PNG của ảnh xem trước (320×180 hoặc vừa khít khung đó), hoặc undefined khi không vẽ được. Chờ phông …
const packNeedsNotation = (p: PresetPayload) =>   // Gói scene có widget Bản nhạc đang hiện: ảnh dựng tại chỗ cần bản dựng bản nhạc (bất đồng bộ) mới thấy bản nhạ…
async function packPreviewDataUrlWithNotation(payload: PresetPayload, get: NotationGetter): Promise<string | undefined>   // Như packPreviewDataUrl nhưng gói scene có Bản nhạc thì dựng bản nhạc trên bài mẫu qua `get` (Worker của ứng d…
function bytesOfDataUrl(url: string | undefined): Uint8Array | undefined   // Giải data URL PNG thành byte (undefined nếu không phải data URL base64).
function dataUrlOfBytes(b: Uint8Array): string   // Byte PNG → data URL để hiện trong <img>.
async function packPreviewPng(payload: PresetPayload, src: PackPreviewSource = {}): Promise<Uint8Array | undefined>   // Ảnh PNG để nhúng vào gói (chờ phông xong rồi mới vẽ). undefined = không dựng được: gói đóng không kèm ảnh.
```

#### `apps/web/src/lib/paintDrag.ts`

Kéo để bật/tắt nhanh (như cột mắt/khoá của After Effects), dùng chung cho danh sách Track và danh sách Lớp của Editor.

```text
interface PaintOptions
const clickIsKeyboard = (e: { detail: number }) =>   // Nút chỉ nên xử lý onClick khi đến từ bàn phím; chuột/cảm ứng đã xử lý ở pointerdown.
function startPaintDrag(e: { button: number; isPrimary: boolean; target: EventTarget; clientX: number; clientY: number; ctrlKey?: boolean }, o: PaintOptions): void
```

#### `apps/web/src/lib/palette.ts`

Bảng màu (palette) cho track (T-49, REQ-UI-11): đọc bảng màu từ chữ dán vào hoặc tệp, gán lần lượt cho track, lưu theo trình duyệt,

```text
interface Palette
type PaletteFormat
interface PaletteParse
const MAX_PALETTE_COLORS
function parsePalette(text: string): PaletteParse   // Đọc bảng màu từ chữ: tự nhận Coolors, .gpl, JSON (mảng mã hoặc {name, colors}), biến CSS (--x: #…;) hay danh …
function assignPalette(trackIds: readonly string[], colors: readonly string[]): Record<string, string>   // Gán lần lượt: track thứ i nhận màu thứ i; ít màu hơn track thì quay vòng lại từ đầu. Không có màu → {}.
function pushRecent(list: readonly string[], color: string, max = RECENT_MAX): string[]   // Đưa màu vừa dùng lên đầu danh sách gần đây (bỏ trùng, tối đa `max`). Mã sai thì giữ nguyên danh sách.
function sanitizePalettes(raw: unknown): Palette[]   // Bảng màu đã lưu đọc từ localStorage: bỏ mục hỏng, tên rỗng, bảng không màu; tên trùng giữ bản đầu.
function upsertPalette(list: readonly Palette[], p: Palette): Palette[]   // Thêm hoặc thay (cùng tên) một bảng màu; bảng mới lên đầu.
const loadPalettes = () =>
const savePalettes = (list: readonly Palette[]) =>
const loadRecent = () =>
const saveRecent = (colors: readonly string[]) =>
```

#### `apps/web/src/lib/panelLayout.ts`

Bố cục panel đổi cỡ (UI-DIRECTION 5.3, DESIGN.md "Panel đổi cỡ"). Thẻ Dựng (T-169, D-86 mục 7; profile 'build'): cột Phong cách video bên trái (`layers`), cột Thuộc tính bên phải …

```text
type PanelId
type CollapsibleId
interface PanelLayout
const PANEL_LIMITS
const DEFAULT_LAYOUT
interface Profile   // Cỡ mặc định và giới hạn. Cột trái là Phong cách video (ảnh thu nhỏ co theo bề rộng; 240 px: Datamatics FIRST …
const PROFILES
const RAIL   // Cỡ khi thu gọn: dải dọc chứa nút mở (cột) và thanh tiêu đề (timeline).
const STAGE_MIN   // Sân khấu luôn còn tối thiểu chừng này (px) để khung preview không bị bóp mất. Chiều cao: Timeline kéo lên đượ…
function parseLayout(raw: unknown, pf: Profile = PROFILES.build, timelineOpen?: boolean): PanelLayout   // Đọc bố cục đã lưu; trường thiếu hoặc sai lấy mặc định, số ngoài giới hạn bị kẹp. `timelineOpen`: mặc định của…
const setSize = (l: PanelLayout, id: PanelId, v: number, pf: Profile = PROFILES.build) =>   // Đặt cỡ một panel (kẹp trong giới hạn của nó).
const toggle = (l: PanelLayout, id: CollapsibleId, open: boolean) =>
const resetSize = (l: PanelLayout, id: PanelId, pf: Profile = PROFILES.build) =>
function stageReserve(r: Pick<Resolved, 'props' | 'timeline'>, hold: { props: boolean; timeline: boolean }, base: PanelLayout['size'] = DEFAULT_LAYOUT.size):    // Phần chiều rộng/cao (px) cộng thêm cho phép tính cỡ khung để khung giữ nguyên khi kéo bảng to hơn mặc định (v…
interface Resolved
function resolveLayout(l: PanelLayout, view: { width: number; height: number }, _advanced: boolean, pf: Profile = PROFILES.build): Resolved   // Cỡ thật để vẽ trong khung `view` (px): panel thu gọn còn dải RAIL/TIMELINE_BAR; nếu cửa sổ hẹp tới mức sân kh…
```

#### `apps/web/src/lib/parseInWorker.ts`

Client parse thật: tạo Worker từ URL do Vite sinh, qua chính sách Trusted Types (NFR-SEC-06).

```text
const parseInWorker
```

#### `apps/web/src/lib/parserClient.ts`

Khách của Worker parse: parseInWorker() ghép id thông điệp với Promise; ParseFailure.

```text
class ParseFailure extends Error
  constructor(code: string, message: string, details?: Record<string, unknown>)
interface WorkerLike   // Tối thiểu của Worker mà client cần (để test thay bằng Worker giả).
function createParserClient(spawn: () => WorkerLike)
function createLatestGate()   // Chỉ nhận kết quả của yêu cầu mới nhất (T-02): mỗi lần bắt đầu lấy một vé; kết quả về muộn của vé cũ bị bỏ qua…
```

#### `apps/web/src/lib/peaksClient.ts`

Client sóng âm (T-08, §6.2.5): gửi PCM mono sang Worker theo khối, mỗi lần một khối (chờ ack) nên bộ nhớ tạm chỉ ~4 MB.

```text
const CHUNK_SAMPLES
interface PeaksWorkerLike
function computePeaksViaWorker(buf: PcmBuffer, makeWorker: () => PeaksWorkerLike, chunk = CHUNK_SAMPLES): Promise<Float32Array>
function computePeaksSync(buf: PcmBuffer, chunk = CHUNK_SAMPLES): Float32Array   // Cùng kết quả, chạy ngay trên luồng gọi (test và so sánh bit).
async function peaksFor(id: string, buf: PcmBuffer, makeWorker: () => PeaksWorkerLike): Promise<Float32Array>   // Bộ đệm ≤ 1 tệp (≈ 0,9 MB cho 20 phút).
```

#### `apps/web/src/lib/penPath.ts`

Bút và Cọ trên sân khấu (T-135, D-74, WIDGET-REVAMP §4.2): hàm thuần đổi nét vẽ (toạ độ thiết kế, pt) thành đường Bézier của lớp Hình (PATH),

```text
type Pt
interface Anchor   // Điểm neo kèm hai tay nắm (toạ độ tuyệt đối, cùng hệ với điểm neo).
interface DrawnPath
interface Box
const corner = (p: Pt) =>
function rdp(pts: readonly Pt[], eps: number): Pt[]   // Ramer–Douglas–Peucker: bỏ điểm cách đường nối hai đầu dưới `eps`. Giữ điểm đầu và cuối. Lặp bằng ngăn xếp (né…
function smoothAnchors(pts: readonly Pt[], closed: boolean): Anchor[]   // Nối các điểm bằng Bézier trơn (Catmull–Rom đều → tay nắm = ±(điểm sau − điểm trước)/6). Đường hở: hai đầu khô…
function brushPath(raw: readonly Pt[], eps: number): DrawnPath | null   // Nét cọ → đường: bỏ điểm sát nhau, làm gọn bằng RDP (`eps` pt), khớp Bézier trơn. Đầu và cuối gần nhau (≤ 2·ep…
function pathsBounds(paths: readonly DrawnPath[]): Box | null   // Khung bao của các đường (gồm cả tay nắm: Bézier nằm trong bao lồi của điểm điều khiển).
function fitPaths(paths: readonly DrawnPath[], look: Look):    // Đặt khung widget vừa các đường: phần trong = khung bao (mỗi cạnh tối thiểu max(4, 2·inset) để Render Core khô…
function layerPaths(layout: Pick<WidgetLayout, 'x' | 'y' | 'width' | 'height'>, props: Pick<ShapeProps, 'paths'> & Look): DrawnPath[]   // Đường đã lưu của một lớp Hình → toạ độ thiết kế (lớp không xoay).
function canAppendTo(w: { type: string; layout: WidgetLayout; properties: unknown; animate?: Record<string, unknown>; parent?: string; motion?: unknown }): boolean   // Lớp Hình nhận thêm (hoặc sửa) đường được không: loại PATH, không xoay, không có cha hay chuyển động cấp widge…
function refit(layout: WidgetLayout, props: ShapeProps, paths: readonly DrawnPath[]):    // Bố cục và đường mới của lớp sau khi thêm/đổi đường (khung bao lại cho vừa mọi đường). `paths` ở toạ độ thiết …
function svgPath(p: DrawnPath): string   // Bút: đường đang vẽ → chuỗi SVG `d` để xem trước (toạ độ thiết kế).
const dragHandles = (a: Anchor, p: Pt) =>   // Bút: kéo khi đặt điểm → tay nắm ra theo con trỏ, tay nắm vào đối xứng.
function moveAnchor(a: Anchor, part: 'anchor' | 'in' | 'out', p: Pt, free = false): Anchor   // Kéo một điểm neo: tay nắm đi theo. Kéo một tay nắm: tay kia đối xứng (giữ góc trơn), trừ khi `free` (Alt).
function spectrumPathOf(w: { type: string; layout: WidgetLayout; properties: unknown }):    // Đường nền cho Phổ tần hình Đường vẽ (T-53, 1.1): đường đầu tiên có ít nhất 2 điểm neo của một lớp Hình PATH, …
```

#### `apps/web/src/lib/pitchText.ts`

Đọc/ghi tên nốt cho ô "Dải cao độ" (C1, C#3, Db2). Tệp JSON vẫn lưu số MIDI (pitchMin/pitchMax); chỉ giao diện dùng tên nốt.

```text
function parsePitch(text: string): number | null   // "C4" → 60, "c#3" → 49, "Db2" → 37, "60" → 60. Ngoài 0–127 hoặc sai cú pháp → null.
```

#### `apps/web/src/lib/playback.ts`

Kho đồng hồ phát nằm ngoài state của React (T-70): vòng requestAnimationFrame chỉ cập nhật kho này, và chỉ các phần

```text
interface Playback
function createPlayback(frame: Frame = browserFrame, engine: AudioEngine = createAudioEngine(browserEngineDeps)): Playback   // Không có âm thanh: t tiến theo dt giữa các khung (performance.now). Có âm thanh: t đọc từ đồng hồ chủ AudioCo…
function usePlayback<T>(p: Playback, select: (s: ClockState) => T): T   // Theo dõi một phần của đồng hồ; chọn giá trị nguyên thuỷ (số, boolean) để chỉ vẽ lại khi nó đổi.
function usePlaybackLoop(p: Playback): boolean   // Có đang lặp không (cho nút Lặp trên thanh phát).
```

#### `apps/web/src/lib/pngSequence.ts`

Xuất nền trong suốt (T-55, REQ-EXPORT-08): chuỗi PNG (kèm `.wav` nếu muốn) ghi vào thư mục (File System Access) hoặc gói `.zip`.

```text
const PNG_BYTES_PER_PIXEL   // Byte mỗi điểm ảnh ước tính của PNG khung HUD trong suốt (phần lớn trống nên nén tốt). Chỉ để pre-flight; số t…
const ZIP_WARN_BYTES   // Gói zip giữ cả trong bộ nhớ: trên mức này khuyên chọn thư mục.
function pngName(base: string, k: number, total: number): string   // `tên_000001.png` (đếm từ 1, đủ chữ số cho cả chuỗi, tối thiểu 6).
const safeBase = (s: string) =>   // Tên gốc an toàn cho tệp: bỏ ký tự cấm trên Windows/macOS, tối đa 80 ký tự.
function estimatePngBytes(o: { width: number; height: number; frames: number; wavSeconds?: number; sampleRate?: number; channels?: number }): number
function wavBytes(channels: readonly Float32Array[], sampleRate: number): Uint8Array   // WAV PCM 16 bit little-endian, xen kẽ kênh, kẹp −1…1.
interface SequenceSink   // Đích ghi chuỗi tệp. `finish` trả Blob zip (đích zip) hoặc null (đích thư mục: đã ghi xong từng tệp).
function zipSink(): SequenceSink   // Gói zip phát luồng (fflate Zip + ZipPassThrough): PNG đã nén nên lưu nguyên, không tốn CPU nén lại. Các mảnh …
interface DirTarget   // Thư mục do người dùng chọn (showDirectoryPicker): tay cầm clone được sang Worker. Ghi từng tệp ngay, không gi…
function dirSink(dir: DirTarget): SequenceSink
interface AlphaProbeDeps   // Phần phụ thuộc trình duyệt của phép dò alpha thật; tiêm vào để test.
async function vp9AlphaUsable(width: number, height: number, deps: AlphaProbeDeps = {}, timeoutMs = 3000): Promise<boolean>   // Dò VP9 có alpha bằng một lần mã hoá thật (T-09). `isConfigSupported` một mình KHÔNG đủ: đo 2026-12-01, Firefo…
async function vp9AlphaSupported(width: number, height: number, encoder?: { isConfigSupported(c: object): Promise<{ supported?: boolean }> }): Promise<boolean>   // Pre-flight của VP9 có alpha (chỉ phát hiện, theo `isConfigSupported`; dùng `vp9AlphaUsable` khi cần chắc). `e…
```

#### `apps/web/src/lib/prefs.ts`

Lưu tuỳ chọn người dùng vào localStorage (tiện lợi cho từng trình duyệt; mọi truy cập đều có try/catch, thiếu thì dùng mặc định).

```text
function loadPref<T extends object>(name: string, fallback: T): T
function savePref(name: string, value: unknown): void
```

#### `apps/web/src/lib/presetDrag.ts`

Kéo ô phong cách / preset của tôi (VideoStyles) thả lên thanh cảnh (Timeline lớp, dải Cảnh ở thẻ Xem trước): D-86 mục 5, T-168/T-167.

```text
const PRESET_MIME   // Loại dữ liệu kéo của một ô phong cách; giá trị là `style:<id>` (phong cách dựng sẵn) hoặc `user:<id>` (preset…
type PresetKind
const presetPayload = (kind: PresetKind, id: string) =>
function parsePresetPayload(s: string): 
const carriesPreset = (e: { dataTransfer: Pick<DataTransfer, 'types'> | null }) =>   // Sự kiện kéo đang mang một ô phong cách (dùng ở dragover, khi chưa đọc được dữ liệu).
```

#### `apps/web/src/lib/presetFile.ts`

Mở/lưu preset .json (T-07, REQ-STORAGE-02, NFR-SEC-04). Phần kiểm lược đồ nằm ở Render Core (`sanitizeScene`);

```text
interface PresetResult
async function readPresetFile(file: Pick<File, 'name' | 'size' | 'text'>): Promise<PresetResult>   // Đọc một tệp preset. Ném `SceneError` (ERR_PRESET_TOO_LARGE / ERR_PRESET_INVALID / ERR_SCHEMA_NEWER).
function parsePresetText(text: string): 
const serializePreset = (scene: SceneDocument) =>
function presetFileName(name: string): string   // Tên tệp an toàn từ tên preset: chữ/số/gạch, tối đa 60 ký tự.
function downloadPreset(scene: SceneDocument): void   // Tải xuống bằng Blob + liên kết (không cần quyền, chạy với CSP của ứng dụng).
```

#### `apps/web/src/lib/presetPack.ts`

Gói preset để chia sẻ (T-24, REQ-STORAGE-06, CUSTOMIZATION §6.2–6.3): `.dawviz-preset.zip` gồm `preset.json` (vỏ chung + nội dung theo loại)

```text
const PRESET_FORMAT
const PRESET_KINDS
type PresetKind
const PRESET_LICENSES   // Giấy phép SPDX được nhận (cùng danh sách với scripts/preset-check, COMMUNITY-CONTENT §3–4).
const PRESET_PACK_LIMITS
const PRESET_EXT
const PRESET_PREVIEW_FILE   // Ảnh xem trước nhúng trong gói (T-31): tệp `preview.png` ở gốc gói, ghi trong preset.json (`preview: { file, s…
const PRESET_PREVIEW_LIMITS
type PresetPayload
interface PresetInfo
interface PresetAsset
type PresetPackErrorCode   // Mã của tài nguyên (ERR_ASSET_*, cùng chuỗi dịch với nạp tệp lẻ, T-21) dùng khi MỘT TÀI NGUYÊN trong gói bị từ…
class PresetPackError extends Error
  constructor(code: PresetPackErrorCode, message: string, details?: Record<string, unknown>)
function presetFileName(name: string): string   // Tên tệp gói: slug chữ thường a-z0-9- (bỏ dấu), thêm đuôi `.dawviz-preset.zip`.
async function buildPresetPack(info: PresetInfo, payload: PresetPayload, assets: readonly PresetAsset[] = [], now = new Date(), preview?: Uint8Array): Promise<Uint8Array>   // `preview`: ảnh PNG xem trước (tuỳ chọn, xem PRESET_PREVIEW_LIMITS); ảnh sai định dạng hoặc quá cỡ → PresetPac…
function checkPreviewImage(data: Uint8Array, limits = PRESET_PREVIEW_LIMITS):    // Kiểm ảnh xem trước: PNG thật (magic bytes + IHDR), cỡ tệp và cạnh trong giới hạn. Ném PresetPackError.
async function planPackAssets(have: readonly { id: string; name: string }[], assets: readonly PresetAsset[]): Promise<   // Kiểm trùng băm tài nguyên của gói với tài nguyên có sẵn trong phiên (T-31): cùng băm → dùng lại bản có sẵn (k…
interface ReadPreset
function presetPayloadOf(kind: Exclude<PresetKind, 'scene'>, body: Record<string, unknown>, info: { name: string; license: string }, warnings: SceneWarning[] = []): PresetPayload   // Nội dung một preset KHÔNG phải scene từ thân JSON (`style` / `bezier` / `properties` / `transition`), qua đún…
async function readPresetPack(bytes: Uint8Array, limits = PRESET_PACK_LIMITS): Promise<ReadPreset>   // Đọc gói một preset: nội dung qua đúng bộ kiểm của loại. Lỗi → PresetPackError có mã. Gói `collection` bị từ c…
async function embedPreview(bytes: Uint8Array, preview: Uint8Array, limits = PRESET_PACK_LIMITS): Promise<Uint8Array>   // Ghi (hoặc thay) ảnh xem trước vào một gói đã có mà không đổi nội dung khác (preset:check --embed-preview). Ki…
const COLLECTION_MAX_PRESETS   // Số scene tối đa trong một bộ (cùng trần số tệp của gói: tài nguyên dùng chung nên số scene có thể nhiều hơn s…
interface CollectionItem
interface ReadCollection
async function buildCollectionPack(info: PresetInfo, items: readonly CollectionItem[], assets: readonly PresetAsset[] = [], now = new Date()): Promise<Uint8Array>   // Đóng gói nhiều scene thành một tệp `.dawviz-preset.zip` loại `collection`. Tài nguyên dùng chung được khử trù…
async function readCollectionPack(bytes: Uint8Array, limits = PRESET_PACK_LIMITS): Promise<ReadCollection>   // Đọc bộ preset: kiểm như gói lẻ (cỡ, băm, giấy phép), mỗi scene qua `sanitizeScene`. Gói loại khác → ERR_PRESE…
```

#### `apps/web/src/lib/problems.ts`

Lỗi/cảnh báo của thư viện → chuỗi đã dịch theo mã (REQ-I18N-04). Thông điệp gốc của thư viện chỉ là "chi tiết kỹ thuật".

```text
interface Problem
const COSMETIC_WARNINGS   // Cảnh báo KHÔNG làm đổi hình người dùng thấy: chỉ là xấp xỉ đường cong automation, automation chưa đọc (độ sán…
function describeProblem(i18n: Pick<I18n, 'has' | 't'>, kind: 'error' | 'warning', code: string, message?: string, details?: Record<string, unknown>): Problem
```

#### `apps/web/src/lib/projectPack.ts`

Project Pack `.zip` (T-10, REQ-STORAGE-03/04): đóng gói và mở lại một phiên làm việc.

```text
const PACK_SCHEMA_VERSION
const PACK_LIMITS   // Giới hạn khi nhập pack [PROVISIONAL]; lấy theo REQ-PARSER-00 nhưng chặt hơn vì pack do ứng dụng tạo.
type PackLimits
type PackErrorCode
class PackError extends Error
  constructor(code: PackErrorCode, message: string, details?: Record<string, unknown>)
type PackRole
interface PackFileEntry
interface PackManifest
interface PackInput
interface PackContents
function safeName(name: string, fallback: string): string   // Chuẩn hoá tên tệp người dùng thành một thành phần đường dẫn an toàn (không `/`, `\`, `..`, ký tự điều khiển).
function isSafePackPath(p: string): boolean   // Đường dẫn trong ZIP có an toàn không (REQ-PARSER-00).
async function sha256Hex(bytes: Uint8Array): Promise<string>
async function buildPack(input: PackInput): Promise<Uint8Array>
async function readPack(bytes: Uint8Array, limitsIn: Partial<PackLimits> = {}): Promise<PackContents>
```

#### `apps/web/src/lib/psdClient.ts`

Nạp PSD trong Worker (D-79): mỗi lần nạp một Worker riêng, xong thì tắt (tệp PSD lớn giữ nhiều bộ nhớ). Tạo Worker qua Trusted Types như các Worker khác.

```text
function readPsdInWorker(bytes: Uint8Array, mode: PsdMode): Promise<PsdDoc>
```

#### `apps/web/src/lib/psdDoc.ts`

Kiểu dữ liệu, giới hạn và lỗi của bộ nạp PSD (D-79), tách khỏi lib/psdRead.ts để giao diện dùng mà không kéo ag-psd vào gói chính

```text
interface PsdBox   // Kiểu dữ liệu, giới hạn và lỗi của bộ nạp PSD (D-79), tách khỏi lib/psdRead.ts để giao diện dùng mà không kéo …
interface PsdNode
interface PsdImage
interface PsdDoc
type PsdMode
type Encode   // Ảnh RGBA 8 bit → bytes PNG.
const PSD_LIMITS
class PsdError extends Error
  constructor(code: string, message: string, details?: Record<string, unknown>)
function checkHeader(b: Uint8Array): void   // Chữ ký `8BPS`, phiên bản 1 (PSD). Phiên bản 2 là PSB (tệp lớn): chưa nhận.
type Pixels
function to8bit(p: Pixels): Uint8ClampedArray   // Điểm ảnh 8/16/32 bit của ag-psd → RGBA 8 bit.
```

#### `apps/web/src/lib/psdModel.ts`

Ánh xạ cây lớp PSD (lib/psdRead.ts) sang lớp DawViz (D-79, VISUAL-LAYERS §1.3): cả tệp → MỘT lớp precomp cỡ khung; nhóm → precomp con;

```text
const blendOf = (psd: string) =>
interface PsdWarning
interface MapCtx
interface MapResult
function fitDoc(doc: Pick<PsdDoc, 'width' | 'height'>, canvas: { width: number; height: number })   // Đặt vừa khung và căn giữa (như ảnh nền "contain"): hệ số và độ dời.
function mapPsd(doc: PsdDoc, ctx: MapCtx): MapResult   // Cây lớp → nội dung precomp của tệp (lớp đáy vẽ trước, như Photoshop).
function flatLayout(doc: Pick<PsdDoc, 'width' | 'height'>, canvas: { width: number; height: number }): WidgetLayout   // Nạp "một ảnh": ảnh ghép của cả tệp, đặt vừa khung.
```

#### `apps/web/src/lib/psdRead.ts`

Đọc tệp Photoshop (.psd) bằng ag-psd (D-79, VISUAL-LAYERS §1) thành cây lớp gọn `PsdDoc`: hộp của lớp, chế độ hoà trộn, độ đục, ẩn/hiện,

```text
re-export * from './psdDoc.ts'
async function readPsdDoc(bytes: Uint8Array, mode: PsdMode, encode: Encode): Promise<PsdDoc>   // Đọc PSD → `PsdDoc`. `flat`: chỉ ảnh ghép của cả tệp; `layers`: cây lớp kèm ảnh từng lớp và mặt nạ.
```

#### `apps/web/src/lib/quickMusic.ts`

Gắn nhạc nhanh (T-137, D-74, WIDGET-REVAMP §4.3): mỗi công thức sinh một hoạt hình (binding hoặc biểu thức) cho MỘT ô số/màu, rồi người dùng

```text
const QUICK_RECIPES
type QuickRecipe
const recipesFor = (f: Pick<AnimField, 'kind'>) =>   // Công thức dùng được cho một ô: số hoặc màu (bật/tắt, lựa chọn, chữ không có).
function quickAnimation(w: Pick<WidgetSpec, 'layout' | 'properties'>, f: AnimField, recipe: QuickRecipe): Animation | null   // Hoạt hình của một công thức cho ô `f` của widget `w`; null nếu công thức không hợp với ô.
const currentValue   // Giá trị tĩnh hiện tại (để kiểm và hiển thị).
```

#### `apps/web/src/lib/scratchCanvas.ts`

Canvas phụ cho mặt nạ lớp (T-136): Render Core xin hai canvas cỡ đích (nội dung + mặt nạ) qua `RenderTarget.scratch`.

```text
function createScratch(): NonNullable<RenderTarget['scratch']>   // Hàm `scratch` cho RenderTarget: hai canvas (slot 0, 1), tạo khi cần, đổi cỡ khi đích đổi cỡ.
```

#### `apps/web/src/lib/sectionState.ts`

Mục nào của inspector đang thu gọn (theo id mục, dùng chung Xem trước và Editor), nhớ qua localStorage (lib/prefs.ts).

```text
function setSectionOpen(id: string, open: boolean): void
function useSectionOpen(id: string): [boolean, (open: boolean) => void]
```

#### `apps/web/src/lib/session.ts`

Keo dán giữa App, kho IndexedDB và Project Pack (T-10): đọc byte tệp (có nhớ), dựng Snapshot/Pack, đọc Pack thành dữ liệu mở phiên.

```text
interface SchemaItem
interface SessionData
interface SessionParts
const bytesOf = (f: Blob) =>   // Byte của tệp, đọc một lần cho mỗi đối tượng File (tự lưu mỗi 500 ms không được đọc lại tệp hàng chục MB).
async function blobsOf(p: SessionParts): Promise<StoredBlob[]>
async function snapshotOf(p: SessionParts): Promise<Snapshot>
async function packOf(p: SessionParts, now: Date): Promise<Uint8Array>
async function sessionFromPack(bytes: Uint8Array): Promise<
function downloadBytes(bytes: Uint8Array, fileName: string, type = 'application/zip'): void   // Tải xuống một khối byte bằng Blob + liên kết (không cần quyền).
```

#### `apps/web/src/lib/sessionAssets.ts`

Tài nguyên của phiên (T-21, AD-12, REQ-STORAGE-05): ảnh (PNG/JPEG/WebP/GIF), SVG (chỉ vẽ dạng ảnh) và phông (WOFF2/WOFF/TTF/OTF).

```text
type AssetKind
interface AssetMeta
const ASSET_LIMITS
type AssetErrorCode
class AssetError extends Error
  constructor(code: AssetErrorCode, message: string, details?: Record<string, unknown>)
const IMAGE_ACCEPT   // Chọn tệp: phần mở rộng gợi ý cho hộp chọn (nhận dạng thật vẫn bằng nội dung).
const FONT_ACCEPT
function sniff(b: Uint8Array):    // Nhận dạng theo magic bytes; SVG theo phần đầu văn bản. Không nhận ra → null.
function imageDimensions(b: Uint8Array):    // Kích thước ảnh đọc thẳng từ phần đầu tệp (PNG, GIF, JPEG, WebP), KHÔNG giải mã: để gói preset bị từ chối trướ…
function svgProblems(text: string): string[]   // Lý do một SVG bị từ chối (rỗng = an toàn để vẽ dạng ảnh và mang theo trong gói).
async function sha256Id(bytes: Uint8Array): Promise<string>
function fontFamilyFor(fileName: string, taken: ReadonlySet<string>): string   // Họ phông từ tên tệp (bỏ đuôi, chỉ giữ chữ/số/khoảng trắng/gạch), không trùng họ đã có; tối đa 40 ký tự.
async function acceptAsset(list: readonly AssetMeta[], name: string, bytes: Uint8Array): Promise<   // Kiểm và nhận một tệp vào danh sách tài nguyên của phiên. Trả meta (đã có thì trả bản cũ, không thêm). Ném Ass…
function checkImageSize(name: string, w: number, h: number): void   // Cạnh ảnh sau giải mã: quá 8192 px thì từ chối.
const packAssetName = (m: Pick<AssetMeta, 'id' | 'name'>) =>   // Tên tệp tài nguyên trong Project Pack: `asset-<16 hex đầu>-<tên gốc an toàn>`; đọc lại bằng parsePackAssetNam…
const parsePackAssetName = (n: string) =>
function referencedAssets(scene: WidgetsLike): string[]   // Tài nguyên mà scene dùng, kể cả trong precomp (D-69): ảnh của widget Ảnh, sprite cột Phổ tần (T-53) và phông …
function missingAssets(scene: WidgetsLike, have: ReadonlySet<string>): string[]
function missingFonts(scene: SceneDocument, sessionFamilies: Iterable<string>): string[]   // Họ phông mà scene dùng (kể cả trong precomp) nhưng chưa nạp vào phiên: không phải phông đóng gói và không có …
```

#### `apps/web/src/lib/settingsSearch.ts`

Tìm thiết lập (REQ-UI-13, T-60): so khớp chữ người dùng gõ với nhãn đã dịch của mục/ô thiết lập. Hàm thuần, không DOM.

```text
function foldText(s: string): string   // Chữ thường, bỏ dấu (NFD + bỏ dấu kết hợp, đ → d), gộp khoảng trắng.
const queryTerms = (q: string) =>   // Các từ của câu tìm (đã gập). Rỗng = không tìm.
function matchesQuery(text: string, q: string): boolean   // `text` có chứa đủ mọi từ của `q` không. Câu tìm rỗng thì luôn khớp.
function filterByQuery<T>(items: readonly T[], label: (x: T) => string, q: string): T[]   // Lọc danh sách theo nhãn; câu tìm rỗng thì giữ nguyên.
```

#### `apps/web/src/lib/spectrumClient.ts`

Client phân tích phổ (T-53): gửi PCM sang Worker từng khối (mono: một mảng; stereo: trái + phải, T-105; chờ ack, bộ nhớ tạm ~8 MB), có bộ đệm theo định danh tệp (SHA-256).

```text
interface SpectrumWorkerLike
function computeSpectrumViaWorker(buf: PcmBuffer, makeWorker: () => SpectrumWorkerLike, chunk = CHUNK_SAMPLES): Promise<AudioFeatures>
function computeSpectrumSync(buf: PcmBuffer): AudioFeatures   // Cùng kết quả, chạy ngay trên luồng gọi (test).
async function spectrumFor(id: string, buf: PcmBuffer, makeWorker: () => SpectrumWorkerLike): Promise<AudioFeatures>   // Bộ đệm một tệp (≈ 3 MB cho 5 phút: 100 khung/s × 128 dải).
```

#### `apps/web/src/lib/store.ts`

Store có hoàn tác (T-07, Technical Design §6.4). TypeScript thuần, không React, không đọc đồng hồ thật (đồng hồ truyền vào để test).

```text
interface Command
interface History
interface StoreState
const HISTORY_LIMIT
const MERGE_WINDOW_MS
interface Store
function createStore<D>(initial: D, opts: { limit?: number; now?: () => number } = {}): Store<D>
```

#### `apps/web/src/lib/storeReact.ts`

Cầu nối React cho store có hoàn tác: `useStoreState` (useSyncExternalStore) và ngữ cảnh cử chỉ cho thanh trượt (T-07).

```text
function useStoreState<D>(store: Store<D>): StoreState<D>
interface Gesture   // Một cử chỉ kéo = một bước hoàn tác. Mặc định là no-op để thành phần dùng được ngoài App (test, storybook).
const GestureContext
function useGesturePointer():    // Cho thanh trượt: `onPointerDown` mở cử chỉ, đóng ở pointerup/pointercancel bất kể con trỏ thả ở đâu (cũng đón…
```

#### `apps/web/src/lib/tempoRows.ts`

Ghi đè tempo từ bảng dòng người dùng gõ (T-10, REQ-PARSER-07, D-24/D-29). Thuần: dùng chung với Project Pack.

```text
type TempoPoint
type TempoOverride
type TempoUnit
interface TempoRow
interface TempoDraft
const emptyDraft = () =>
const BPM_MIN
const readBpm = (t: string) =>   // BPM có thể gõ dấu phẩy (vi) hoặc chấm.
const bpmOk = (b: number) =>
type DraftResult
function draftToOverride(d: TempoDraft): DraftResult   // Một dòng chỉ có BPM (không vị trí, không dấu nhịp) → số BPM; nhiều dòng → mảng điểm đã đổi vị trí.
function sanitizeDraft(v: unknown): TempoDraft   // Bảng gõ được lưu nguyên (đơn vị + dòng) trong phiên/Project Pack để mở lại đúng như người dùng nhập; `overrid…
const sourceNeedsTempo = (source: string | undefined) =>
```

#### `apps/web/src/lib/textRef.ts`

Ghi đè kiểu chữ của một chỗ chữ trong widget (T-72, REQ-GRAPHICS-18): đọc/đặt/bỏ theo đường dẫn `size`, `stroke.width`…

```text
type TextPath
function getOverride(ref: TextRef | undefined, path: TextPath): unknown   // Giá trị đang ghi đè ở `path` (undefined = theo kiểu).
const isOverridden = (ref: TextRef | undefined, path: TextPath) =>
function setOverride(ref: TextRef | undefined, path: TextPath, value: unknown): TextRef   // Đặt ghi đè; đối tượng con (stroke/shadow/background) chỉ giữ trường đã đặt.
function clearOverride(ref: TextRef | undefined, path: TextPath): TextRef   // Bỏ ghi đè (↺); đối tượng con rỗng thì bỏ luôn.
function valueAt(st: TextStyle, path: TextPath): unknown   // Giá trị thật ở `path` của một kiểu đã gộp.
interface TextSlot
function getField(props: Obj, field: string): unknown   // Giá trị của chỗ chữ `field` trong thuộc tính (`lineStyles.2` = phần tử 2 của mảng).
function setField(props: Obj, field: string, v: unknown): Obj   // Thuộc tính mới sau khi đặt chỗ chữ `field` (mảng `lineStyles` được nối dài bằng {} nếu cần, phần rỗng ở cuối …
function textSlots(type: WidgetType, props?: Obj): TextSlot[]   // Các chỗ chữ của một loại widget, theo thứ tự hiển thị.
function slotStyles(props: Obj, slot: TextSlot, set: TextStyleSet):    // Kiểu tham chiếu của chỗ chữ (đích của ↺) và kiểu thật đang vẽ. Dòng: tham chiếu = kiểu `styleId` (hoặc mặc đị…
const overrideCount = (ref: TextRef | undefined) =>   // Số thuộc tính đang ghi đè (không tính `styleId`).
function newStyleId(styles: TextStyleSet, name: string): string   // Id kiểu mới từ tên (chữ Latin, số, gạch), không trùng id có sẵn.
```

#### `apps/web/src/lib/textStyles.ts`

Kiểu chữ dùng chung (T-126, D-73, WIDGET-REVAMP §3): đếm chỗ dùng, đổi tên, xoá kiểu, và "Thư viện của tôi" (kiểu mang giữa các dự án,

```text
const MAX_TEXT_STYLES   // Trần số kiểu chữ của một dự án (render-core bỏ kiểu thứ 65 trở đi khi đọc preset).
const MAX_LIBRARY   // Trần số kiểu trong Thư viện của tôi.
const MAX_STYLE_NAME   // Độ dài tên kiểu tối đa (như render-core khi đọc preset).
const isBuiltinStyle = (id: string) =>   // Kiểu dựng sẵn (không xoá được; đổi tên được).
function styleUseCounts(scene: SceneDocument): Record<string, number>   // Số chỗ chữ dùng mỗi kiểu trong cả dự án (widget ở gốc và trong mọi precomp). Một dòng chữ dùng kiểu `styleId`…
function renameTextStyle(set: TextStyleSet, id: string, name: string): TextStyleSet | null   // Đổi tên một kiểu. null = không có kiểu đó, tên rỗng hoặc không đổi.
function deleteTextStyle(scene: SceneDocument, id: string): Pick<SceneDocument, 'textStyles' | 'widgets' | 'comps'> | null   // Xoá kiểu người dùng tạo: bỏ khỏi `textStyles`; mọi chỗ chữ đang chọn kiểu đó (gốc và precomp) bỏ `styleId`, t…
interface LibraryStyle   // ── Thư viện của tôi ──
function sanitizeLibrary(raw: unknown): LibraryStyle[]   // Thư viện hợp lệ từ dữ liệu bất kỳ (tệp hỏng, bản cũ): bỏ mục sai, id trùng, quá MAX_LIBRARY.
function addToLibrary(lib: readonly LibraryStyle[], name: string, style: TextStyle): LibraryStyle[] | null   // Lưu một kiểu vào thư viện. Đã có kiểu cùng tên thì thay nội dung (giữ id, giữ chỗ); chưa có thì thêm cuối. nu…
const removeFromLibrary = (lib: readonly LibraryStyle[], id: string) =>
function copyFromLibrary(set: TextStyleSet, item: LibraryStyle):    // Chép một kiểu từ thư viện vào bộ kiểu của dự án (preset tự đủ, không phụ thuộc máy này): id mới không trùng, …
const loadLibrary = () =>
const saveLibrary = (lib: readonly LibraryStyle[]) =>
```

#### `apps/web/src/lib/textTemplates.ts`

Mẫu của hộp thoại Chữ (D-78, T-138): menu Thêm chỉ còn một mục Chữ; hộp thoại liệt kê Ô chữ điền sẵn chỗ giữ và các widget chữ có

```text
interface TextTemplate   // `box`: Ô chữ (`TEXT`) điền sẵn; `drawn`: widget chữ có phần vẽ riêng (vẫn là loại riêng, đọc preset cũ như tr…
const TEXT_TEMPLATES
const TEXT_WIDGET_TYPES   // Loại widget chữ: không hiện riêng ở menu Thêm nữa mà đi qua hộp thoại Chữ. Tên bài và nghệ sĩ (TRACK_INFO) và…
const menuWidgets = (all: readonly WidgetType[]) =>   // Các loại còn lại của menu Thêm, theo thứ tự cũ.
function widgetFromTemplate(scene: SceneDocument, tpl: TextTemplate, center?: { x: number; y: number }): WidgetSpec   // Widget mới theo mẫu: như `createWidget` rồi ghi đè thuộc tính của mẫu (sâu một tầng cho kiểu chữ).
function demoAst(): UnifiedProjectAST   // Bốn ô nhịp C – Am – F – G, giai điệu đen, hai marker và một dòng lời. Tất định, dựng một lần.
const PREVIEW_T   // Thời điểm của ảnh xem trước: ô nhịp 2 (Am), phách 2, giữa một nốt giai điệu và một âm tiết.
function previewOf(tpl: TextTemplate, base: SceneDocument):    // Scene của ảnh xem trước: chỉ một widget theo mẫu, cỡ như khi thêm vào khung `base` (bề rộng tối đa 720 pt để …
```

#### `apps/web/src/lib/theme.ts`

Theme giao diện ứng dụng (REQ-UI-10, D-52): chỉ đổi màu qua bộ token cố định (UI-DIRECTION mục 5.2; giá trị 1.1 Datamatics ở 8.5, 8.7).

```text
const THEME_TOKENS   // Bộ token màu của một theme (UI-DIRECTION 5.2; 1.1 thêm `tray`: khay sân khấu quanh khung video). Không có tok…
type ThemeToken
type ThemeColors
type ThemeMode
const THEME_MODES
const PALETTES   // Bảng màu nhấn dựng sẵn của 1.1 (UI-DIRECTION 8.5): Đỏ tín hiệu (mặc định), Cam studio, Đồng, Hồng riso.
type Palette
const LEGACY_PALETTES   // Lựa chọn đã lưu từ bản 1.0 (D-82: không làm hỏng tuỳ chọn cũ). "Bản in đỏ" không còn, gần nhất là Đỏ tín hiệu…
interface ThemePref
const DEFAULT_THEME   // Tối là mặc định (REQ-UI-10); Đỏ tín hiệu là bảng màu mặc định của 1.1 (D-82).
const THEME_STORAGE_KEY   // Khoá localStorage; public/theme-boot.js đọc đúng khoá này để áp theme trước lần vẽ đầu.
function sanitizeThemePref(v: unknown): ThemePref
function resolveMode(mode: ThemeMode, systemDark: boolean): 'light' | 'dark'
function applyTheme(root: HTMLElement, pref: ThemePref, systemDark: boolean): void   // Áp lên phần tử gốc bằng thuộc tính (không chèn style nội tuyến, hợp CSP `style-src 'self'`).
function contrast(a: string, b: string): number
interface ContrastFailure
const VIDEO_GROUNDS   // Nền khung video mà đường gióng phải nổi lên: preset "Bản in" (D-51) và nền khung mặc định của Render Core.
interface StateRule   // Trạng thái tô nhạt dùng trong giao diện (`bg-<tint>/<alpha>` của Tailwind, phủ lên một nền). Mỗi luật kiểm `f…
const STATE_RULES
function mix(tint: string, ground: string, alpha: number): string
function checkTheme(colors: Record<string, string>): ContrastFailure[]   // Trả về mọi cặp trượt; mảng rỗng là theme đạt. Theme thiếu token hoặc có token lạ thì ném lỗi (không áp một ph…
```

#### `apps/web/src/lib/thumbnails.ts`

Ảnh thu nhỏ cho cột "Video styles": Render Core vẽ một khung nhỏ của dự án đang mở tại mốc cố định (thumbnailTime), có bộ đệm.

```text
const projectKey = (name: string, ast: UnifiedProjectAST) =>   // Khoá dự án cho bộ đệm: đổi tệp hoặc nội dung thì ảnh vẽ lại.
const THUMB_ZOOM   // Phóng 2 lần quanh vạch phát: ảnh nhỏ thấy nốt và chữ rõ thay vì cả khung thu nhỏ.
const THUMB_ASPECT   // Mọi ảnh thu nhỏ cùng một hình chữ nhật 16:9 dù phong cách là 9:16, 1:1 hay 16:9: cột Video styles giữ nhịp đề…
function playheadCenter(scene: SceneDocument): Pt   // Tâm cắt (đơn vị thiết kế) = vạch phát của Piano Roll đầu tiên; không có Piano Roll thì giữa khung.
function styleThumbnail(styleId: string, scene: SceneDocument, ast: UnifiedProjectAST, pkey: string, width: number, notation?: ReadonlyMap<string, NotationLayout>): string | undefined   // Ảnh thu nhỏ một phong cách (đồng bộ, có bộ đệm). `notation` = bản dựng của các widget Bản nhạc (theo id widge…
const cachedNotationThumbnail = (styleId: string, pkey: string, width: number) =>   // Ảnh có bản nhạc đã có trong bộ đệm chưa (không dựng).
async function styleThumbnailWithNotation(styleId: string, scene: SceneDocument, ast: UnifiedProjectAST, pkey: string, width: number, get: NotationGetter, projectId = pkey, fonts?: NotationFonts): Promise<string | undefined>   // Ảnh thu nhỏ có cả bản nhạc (bất đồng bộ). Scene không có widget Bản nhạc thì như styleThumbnail. Có thì dựng …
```

#### `apps/web/src/lib/timeFormat.ts`

Định dạng thời gian kiểu đồng hồ DAW cho thanh phát và sân khấu (hàm thuần).

```text
function formatClock(sec: number): string   // `m:ss.mmm`, ví dụ 95.0834 → "1:35.083". Số âm hoặc không hữu hạn → "0:00.000".
function bpmAt(tempoMap: readonly TempoPoint[], t: number): number | null   // BPM đang có hiệu lực tại thời điểm t (mốc tempo cuối cùng có timeSeconds ≤ t); không có mốc → null.
```

#### `apps/web/src/lib/timeline.ts`

Logic thuần của panel Timeline và keyframe (UI-DIRECTION 5.3, DESIGN.md "Timeline"): đổi toạ độ ↔ thời gian, thước, thu phóng quanh con trỏ,

```text
const ROW_H   // Chiều cao một hàng thuộc tính và hàng thước (px). Hàng = vùng bấm tối thiểu 24 px (DESIGN.md, 24-Pixel Hit Ru…
const MAX_PPS   // Thu phóng: px mỗi giây, lớn nhất (đủ để chỉnh từng khung 1/60 s). Nhỏ nhất là "vừa khung" (cả bài vừa bề rộng…
const DRAG_SLOP   // Bước lệch khi kéo dưới mức này (px) thì vẫn là nhấp, không phải kéo.
const SNAP_PX   // Khoảng bắt dính (px trên màn hình).
const SAME_TIME   // Hai mốc cách nhau dưới mức này (giây) coi là cùng một chỗ (keyframe "tại vạch phát").
const timeToX = (t: number, pps: number) =>
function laneWheel(e: { deltaX: number; deltaY: number; deltaMode: number; shiftKey: boolean }, overLanes: boolean, canScrollX: boolean, pageW: number):    // Cuộn chuột trong timeline: trả độ dời (px) cần áp bằng tay, hoặc null để trình duyệt tự cuộn. Khi làn dài hơn…
const xToTime = (x: number, pps: number, duration: number) =>
const fitPps = (laneWidth: number, duration: number) =>   // Thu phóng "vừa khung": cả bài nằm vừa bề rộng làn (thời lượng 0 → 100 px/s).
const clampPps = (pps: number, fit: number) =>
function zoomAround(pps: number, factor: number, anchorX: number, scrollLeft: number, fit: number):    // Thu phóng giữ nguyên thời điểm dưới con trỏ: trả px/s mới và vị trí cuộn mới. `anchorX` là toạ độ con trỏ tín…
const rulerStep = (pps: number, minPx = 72) =>   // Bước vạch chính của thước: bước nhỏ nhất mà hai nhãn cách nhau ít nhất `minPx`.
function rulerTicks(from: number, to: number, step: number): number[]   // Các mốc vạch chính trong [from, to] (giây), kể cả 0.
function rulerLabel(t: number, step: number): string   // Nhãn thước: m:ss, thêm phần lẻ khi bước dưới 1 giây (đủ chữ số cho bước đó).
function keySecs(a: KeyAnimation, tempoMap: readonly TempoPoint[]): number[]   // Giây của từng keyframe (mốc theo nhạc đổi qua tempo map; mốc hỏng → NaN).
function valueAt(a: KeyAnimation, t: number, tempoMap: readonly TempoPoint[]): KeyValue   // Giá trị của hoạt hình keyframe tại `t` (đúng như Render Core vẽ).
function beatTimes(tempoMap: readonly TempoPoint[], duration: number): number[]   // Mốc phách (giây) trong [0, duration]: đích bắt dính theo nhạc. Tối đa 20 000 mốc.
function snapTime(t: number, targets: readonly number[], pps: number, tolPx = SNAP_PX):    // Bắt dính: đích gần nhất trong SNAP_PX px (theo thu phóng hiện tại); không có thì giữ nguyên.
function moveKeys(a: KeyAnimation, idx: readonly number[], dt: number, duration: number, tempoMap: readonly TempoPoint[], grid: BarGrid = buildBarGrid(tempoMap as TempoPoint[])):    // Dời các keyframe `idx` của một hoạt hình thêm `dt` giây (kẹp trong [0, duration]). GIỮ loại mốc (giây giữ giâ…
function clampShift(times: readonly number[], dt: number, duration: number): number   // Khoảng dời hợp lệ: kẹp `dt` để không keyframe nào ra ngoài [0, duration].
function removeKeys(a: KeyAnimation, idx: readonly number[]): KeyAnimation | null   // Bỏ nhiều keyframe; hết keyframe thì null (bỏ cả hoạt hình).
const keyRef = (path: string, i: number) =>   // Vùng chọn keyframe: khoá `đường dẫn#chỉ số`.
function parseKeyRef(ref: string): 
function groupRefs(refs: Iterable<string>): Map<string, number[]>   // Nhóm vùng chọn theo thuộc tính: đường dẫn → chỉ số (tăng dần).
function keysInBox(rows: readonly { path: string; times: readonly number[] }[], r0: number, r1: number, t0: number, t1: number): string[]   // Hàng có keyframe trong hộp chọn: hàng thứ `row` (từ 0), keyframe ở giây `times`. Hộp tính bằng hàng [r0, r1] …
function prevKey(times: readonly number[], t: number): number | null   // Keyframe trước/sau `t` (bỏ qua keyframe đúng tại `t`); không có thì null.
function nextKey(times: readonly number[], t: number): number | null
const keyAt = (times: readonly number[], t: number) =>   // Chỉ số keyframe nằm tại `t` (trong SAME_TIME), hoặc -1.
interface KeyClip   // Keyframe đã sao chép: theo đường dẫn, thời điểm tương đối so với keyframe sớm nhất (giây), kèm giá trị và đườ…
function copyKeys(animate: Readonly<Record<string, KeyAnimation>>, refs: readonly string[], tempoMap: readonly TempoPoint[]): KeyClip | null   // Sao chép các keyframe `refs` (mốc nhạc đổi ra giây). Rỗng → null.
interface PasteTime   // Tempo map (+ lưới ô nhịp) của dự án để dán giữ loại mốc nhạc; bỏ trống: chỉ đúng cho keyframe giây (tempo 120…
function pasteKeys(animate: Readonly<Record<string, KeyAnimation | undefined>>, clip: KeyClip, t: number, duration: number, allowed: (path: string) => boolean, maxKeys = 256, time: PasteTime = {}):    // Dán tại `t` (keyframe sớm nhất của bản sao rơi vào `t`, các keyframe khác giữ khoảng cách). Chỉ dán vào đường…
const keyClipboard
function pasteIntoWidget(w: Pick<WidgetSpec, 'type' | 'animate'>, clip: KeyClip, t: number, duration: number, time: PasteTime = {})   // Dán vào một widget: chỉ đường dẫn loại widget nhận, không đè binding, không vượt trần số hoạt hình.
interface BarTick   // Một nhãn vị trí nhạc trên thước: thời điểm (giây) và chữ ("12" cho đầu ô nhịp, "12.3" cho phách lẻ).
function barTicks(grid: BarGrid, from: number, to: number, pps: number, minPx = 56, beatPx = 40): BarTick[]   // Nhãn vị trí nhạc cho cửa sổ [from, to] giây ở `pps` px/giây, theo tempo và nhịp của bài (D-86). Phách cách nh…
```

#### `apps/web/src/lib/timelineRows.ts`

Các dòng của Timeline (DESIGN.md "Timeline"): một dòng có thể gắn nhiều đường dẫn hoạt hình (Vị trí = layout.x + layout.y, như After Effects),

```text
type GroupId   // `transform` hoặc `props.<nhóm>` (nhóm thuộc tính widget, xem `propGroup`).
interface RowDef
const PROP_GROUPS   // Nhóm thuộc tính widget theo thứ tự hiện trong Timeline (kiểu nhóm thả xuống của After Effects).
type PropGroup
function propGroup(path: string): PropGroup   // Nhóm của một đường dẫn thuộc tính: theo tiền tố (keyboard.*, grid.*, animator.*…) rồi theo từ khoá ở tên cuối…
function timelineRows(type: WidgetType, animate: Readonly<Record<string, Animation>> = {}, has: { clone?: unknown; echo?: unknown } = {}): RowDef[]   // Dòng của một loại widget theo thứ tự hiện; `animate` để quyết định có hiện dòng Rộng/Cao (chỉ khi đã animate)…
const rowLabel = (i18n: Pick<I18n, 'has' | 't'>, r: RowDef) =>   // Nhãn của dòng: khoá phần tử dựng từ bộ chọn ("Cột 3–8 · Màu"), dòng khác theo khoá i18n (thiếu thì id).
function groupOrder(type: WidgetType): string[]   // Thứ tự nhóm thuộc tính của loại widget: nhóm của mục Thiết lập trước (D-71), rồi các nhóm đoán theo đường dẫn.
const groupLabelKey = (id: string, has: (k: string) => boolean) =>   // Khoá i18n của tên nhóm: tên nhóm của mục Thiết lập (`web.ws.sec.*`) nếu có, không thì tên nhóm của Timeline.
const rowOfPath = (rows: readonly RowDef[], path: string) =>   // Dòng chứa đường dẫn `path` (vd. layout.y → dòng Vị trí).
interface VKey
function rowKeys(row: RowDef, times: ReadonlyMap<string, readonly number[]>): VKey[]   // Gộp keyframe của các đường dẫn trong một dòng thành hình thoi: keyframe cách nhau ≤ SAME_TIME là một hình tho…
function visibleKeyCount(rows: readonly RowDef[], picked: readonly { path: string; t: number }[]): number   // Số hình thoi người dùng thấy trong tập keyframe đang chọn (x+y cùng thời điểm của dòng Vị trí chỉ tính một).
```

#### `apps/web/src/lib/timeText.ts`

Đọc/ghi thời gian người dùng gõ cho khoảng hiển thị và phase (T-81): "90", "90.5", "1:30", "1:30.25", "1:02:03".

```text
function parseTime(text: string): number | null   // Chuỗi → giây, hoặc null nếu không đọc được.
function formatTime(sec: number): string   // Giây → `m:ss`, thêm phần lẻ (tối đa 3 chữ số, bỏ số 0 cuối) khi có; từ 1 giờ: `h:mm:ss`.
function parseTimeInput(text: string, current: number | null): number | null   // Như ô số thường (`parseNumberInput`): nhận phép tính `+ - /` và ngoặc giữa các giá trị thời gian (`1:30+15`, …
```

#### `apps/web/src/lib/toTextBox.ts`

Lệnh "Chuyển thành Ô chữ" (T-138 phần 2, D-76, WIDGET-REVAMP §5 điểm 4): đổi một widget chữ cũ có tương đương Ô chữ thành Ô chữ (`TEXT`)

```text
type ToTextBlock   // Lý do không chuyển được (khoá `web.toText.reason.<lý do>`).
type ToTextLoss   // Phần không giữ được khi chuyển (khoá `web.toText.lost.<phần>`): báo trong chú thích của nút, không chặn.
type ToTextResult
const canOfferToTextBox = (type: WidgetType) =>   // Loại có nút "Chuyển thành Ô chữ" (widget chữ cũ, trừ chính Ô chữ).
function toTextBox(w: WidgetSpec, scene: SceneDocument): ToTextResult   // Ô chữ tương đương với widget `w` (hoặc lý do không chuyển được).
```

#### `apps/web/src/lib/trackRanges.ts`

Đổi tập track theo đoạn (T-52, REQ-GRAPHICS-14): hàm thuần cho giao diện chỉnh `WidgetSpec.trackRanges`. Quy tắc như Render Core

```text
function addTrackRange(ranges: readonly TrackRange[], tracks: readonly number[]): TrackRange[] | null   // Thêm một đoạn mới ngay sau đoạn cuối (hoặc từ 0 s nếu chưa có đoạn nào), mở tới hết bài, mang `tracks` ban đầ…
const removeTrackRange = (ranges: readonly TrackRange[], i: number) =>
function setTrackRangeTime(ranges: readonly TrackRange[], i: number, edge: 'from' | 'to', v: number | null): TrackRange[] | null   // Đổi một mốc của đoạn `i`. `to` = null: tới hết bài. Mốc không hợp lệ (âm, hoặc to ≤ from) trả null (giữ nguyê…
function toggleTrackRangeTrack(ranges: readonly TrackRange[], i: number, trackIndex: number): TrackRange[] | null   // Bật/tắt một track trong đoạn `i`.
function trackRangesOverlap(ranges: readonly TrackRange[]): boolean   // Có hai đoạn chồng nhau không (đoạn bắt đầu trước thắng, đoạn sau bị che một phần) — dùng để báo cho người dùn…
function dragTrackRangeEdge(ranges: readonly TrackRange[], i: number, edge: 'from' | 'to', t: number): TrackRange[] | null   // Kéo một mốc của đoạn `i` trên timeline (T-52): đổi `from` hoặc `to` thành `t` mà KHÔNG sắp lại (chỉ số đoạn g…
```

#### `apps/web/src/lib/transportKeys.ts`

Phím tắt thanh phát kiểu DAW cho thẻ Preview: Space phát/dừng, Home về đầu.

```text
function bindTransportKeys(win: Pick<Window, 'addEventListener' | 'removeEventListener'>, playback: Playback, focusedByKeyboard?: (el: Element) => boolean): () => void
```

#### `apps/web/src/lib/trustedTypes.ts`

Trusted Types (NFR-SEC-06): trang chạy với `require-trusted-types-for 'script'`, nên mọi URL script (Worker) phải đi qua

```text
const WORKER_POLICY   // Trusted Types (NFR-SEC-06): trang chạy với `require-trusted-types-for 'script'`, nên mọi URL script (Worker) …
function isSameOriginScript(u: string, base: string): boolean   // Hàm thuần: URL `u` (tương đối hoặc tuyệt đối) có cùng origin với `base` và dùng http(s)/blob không.
function trustedWorkerURL(u: string): unknown   // Trả TrustedScriptURL khi trình duyệt có Trusted Types, nếu không trả chuỗi đã kiểm. Ném lỗi nếu URL khác orig…
```

#### `apps/web/src/lib/undoKeys.ts`

Phím tắt hoàn tác (T-07, REQ-UI-02): Ctrl/Cmd+Z hoàn tác; Ctrl/Cmd+Shift+Z và Ctrl+Y làm lại.

```text
function undoAction(e: Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey' | 'shiftKey' | 'altKey'>): 'undo' | 'redo' | null   // Hành động ứng với một phím, hoặc null nếu không phải phím hoàn tác. Tách ra để test không cần DOM.
function bindUndoKeys(target: Pick<Window, 'addEventListener' | 'removeEventListener'>, store: Undoable): () => void
const isMac = () =>   // macOS dùng Cmd, nơi khác dùng Ctrl (chỉ để hiển thị; phím thật chấp nhận cả hai).
function shortcutLabels(mac = isMac()): 
```

#### `apps/web/src/lib/useElementWidth.ts`

Bề rộng (px) của một phần tử, cập nhật khi đổi cỡ. Dùng để chuyển thanh công cụ sang dạng gọn khi chỗ hẹp (container query bằng JS, vì cần đổi cả cấu trúc, không chỉ kiểu).

```text
function useElementWidth(ref: RefObject<HTMLElement>, key: unknown = null, fallback = 9999): number   // `key`: đổi khi phần tử được gắn hoặc tháo (ví dụ khối chỉ dựng khi đã có dự án), để đo lại.
```

#### `apps/web/src/lib/useFlip.ts`

Hook FLIP (lib/flip.ts): các hàng trượt từ chỗ cũ tới chỗ mới khi đổi thứ tự, thay vì nhảy. Dùng ở Timeline lớp (hàng lớp, làn của lớp,

```text
const prefersReducedMotion = () =>   // Người dùng chọn giảm chuyển động (prefers-reduced-motion: reduce).
function useFlip(root: RefObject<HTMLElement | null>, order: string, attr: string): void   // Các phần tử `[attr="<id>"]` trong `root` trượt khi `order` (chuỗi đại diện thứ tự, vd. id nối nhau) đổi. Vị t…
```

#### `apps/web/src/lib/useMenuPlacement.ts`

Vị trí menu thả xuống (T-114): mặc định mở xuống dưới nút; thiếu chỗ phía dưới mà phía trên rộng hơn thì lật lên, và luôn giới hạn chiều cao

```text
interface MenuPlacement
function placeMenu(natural: number, below: number, above: number): MenuPlacement   // Phép tính thuần để kiểm thử: `below`/`above` = chỗ trống (px) dưới/trên nút; `natural` = chiều cao cần của me…
function useMenuPlacement(open: boolean, menu: RefObject<HTMLElement | null>, opts: { anchor?: RefObject<HTMLElement | null>; fixed?: boolean } = {}): MenuPlacement   // `menu`: phần tử menu (đã vẽ). `anchor`: nút/khung neo (mặc định cha của menu). `fixed`: đặt theo cửa sổ (nên …
```

#### `apps/web/src/lib/usePanelLayout.ts`

Trạng thái bố cục panel của thẻ Dựng (T-169): đọc/ghi localStorage (lib/prefs.ts) riêng cho từng chế độ Cơ bản/Nâng cao, đo vùng của thẻ để kẹp cỡ theo cửa sổ (lib/panelLayout.ts).

```text
interface PanelLayoutApi
function usePanelLayout(advanced: boolean): PanelLayoutApi
function usePanelShortcuts(panels: PanelLayoutApi, active: boolean, timeline: boolean, left = true): void   // Phím tắt thu gọn/mở panel khi thẻ đang mở và không gõ chữ. `timeline` = có panel Timeline (thẻ Dựng); `left` …
```

#### `apps/web/src/lib/usePref.ts`

Tuỳ chọn giao diện lưu theo trình duyệt (không vào preset video). Đọc một lần, ghi lại mỗi khi đổi.

```text
function usePref<T extends object>(name: string, fallback: T, sanitize: (raw: Partial<T>) => T = (r) => ({ ...fallback, ...r })): [T, (v: T | ((p: T) => T)) => void]
type UiMode
interface UiPrefs   // Tuỳ chọn bố cục T-70: chế độ (REQ-UI-13, mặc định Cơ bản cho người dùng chính), mục đang mở "Thêm tuỳ chọn", …
const DEFAULT_UI
function sanitizeUi(r: Partial<UiPrefs>): UiPrefs
```

#### `apps/web/src/lib/userPresets.ts`

Preset do người dùng thêm (mở từ tệp .json hoặc "Lưu thành preset" từ phong cách đang chỉnh): lưu theo trình duyệt (localStorage),

```text
interface UserPreset
const MAX_USER_PRESETS
const cleanPresetName = (s: string, fallback = 'Preset') =>
function loadUserPresets(): UserPreset[]
const saveUserPresets = (items: UserPreset[]) =>
function addUserPreset(list: UserPreset[], name: string, scene: SceneDocument):    // Thêm một preset; cùng tên và cùng nội dung với mục có sẵn thì dùng lại mục đó. Đầy thì bỏ mục cũ nhất.
const removeUserPreset = (list: UserPreset[], id: string) =>
const matchUserPreset = (list: UserPreset[], scene: SceneDocument) =>   // Preset có scene đúng bằng scene hiện tại (để đánh dấu ô đang chọn), nếu có.
type ConflictChoice   // ───── Nhập bộ preset (T-111, D-66): trùng tên khác nội dung thì HỎI người dùng ghi đè hoặc đổi tên, không tự …
interface CollectionImportPlan
function planCollectionImport(list: UserPreset[], items: readonly { name: string; scene: SceneDocument }[]): CollectionImportPlan
function uniquePresetName(taken: ReadonlySet<string>, name: string): string   // Tên chưa dùng: `Tên (2)`, `Tên (3)`… (cắt gốc để vẫn trong 60 ký tự).
function applyCollectionImport(list: UserPreset[], plan: CollectionImportPlan, choices: Readonly<Record<string, ConflictChoice>>):    // Áp kế hoạch: `fresh` thêm vào; mỗi mục xung đột theo `choices[tên]` (thiếu lựa chọn = rename, không bao giờ g…
```

#### `apps/web/src/lib/useStageWidth.ts`

Chiều rộng khung xem trước (px), tính theo chỗ còn lại thực sự trong vùng cuộn giữa: khung + dòng thông số + thanh phát

```text
const STAGE_CHROME   // `proof`: Xem trước có khung bản in thử; `plain`: không có (dòng bộ chọn tỉ lệ riêng); `editor`: thẻ Chỉnh sửa…
const STAGE_MIN_WIDTH   // Sàn bề rộng khung (px). Hạ từ 280 xuống 200 (1.0): khung dọc 9:16 vẫn thu nhỏ được khi người dùng mở rộng Tim…
const TRANSPORT_WRAP   // Thanh phát: thời gian xuống hàng hai khi khung hẹp hơn `below` px (container query 30 rem trong index.css); h…
const STACKED_QUERY   // Bố cục xếp chồng của Dựng (dưới breakpoint `lg` của Tailwind) và trần chiều cao khung lúc đó.
function fitStageWidth(o: { availW: number; availH: number; aspect: number; chrome: number; extra: number; /** false: thanh phát không theo bề rộng khung (thẻ Chỉnh sửa) nên không chừa hàng xuống dòng. */ wrap?: boolean }): number
function useStageWidth(scroller: RefObject<HTMLElement>, stage: RefObject<HTMLElement>, o: { aspect: number; chrome: number; extra: number; active: boolean; fallback?: number; /** px cộng thêm vào bề rộng còn lại: giữ cỡ khung khi vùng giữa bị bảng bên cạnh lấn (khung cuộn ngang thay vì thu nhỏ). */ reserve?: number; /** px cộng thêm vào chiều cao còn lại: giữ cỡ khung khi Timeline/Keyframe kéo cao lấn vùng giữa (vùng cuộn dọc thay vì thu nhỏ khung). */ reserveH?: number; wrap?: boolean; /** Dưới lg (panel xếp chồng) vùng cuộn cao theo nội dung: lấy trần 75 % cửa sổ. */ stackedH?: boolean }): number   // `stage` là phần tử bọc khối sân khấu; chỗ còn lại theo chiều dọc = phần vùng cuộn dưới mép trên của nó (tự tí…
```

#### `apps/web/src/lib/videoScenes.ts`

Phong cách video = một scene hoàn chỉnh (D-51): "Paper" là preset đọc từ presets/scene/paper-16x9.json (phong cách mặc định khi mở tệp, khung 16:9 theo quyết định 2026-12-01);

```text
const PAPER_SCENE
const DEFAULT_VIDEO_STYLE
const VIDEO_STYLES   // Phong cách video = scene hoàn chỉnh (cột "Video styles"). Bộ kiểu nốt dựng sẵn KHÔNG nằm ở đây mà ở mục 02 Hì…
const NOTE_PRESETS   // Kiểu nốt dựng sẵn của Render Core: chỉ đổi NoteStyle của Piano Roll trong scene hiện tại, không đổi scene.
const noteStylePreset = (id: string) =>
function matchNotePreset(base: NoteStyle): string   // Bộ kiểu nốt dựng sẵn khớp đúng NoteStyle hiện tại (so toàn bộ trường), hoặc 'custom'.
function videoStyleBase(id: string): NoteStyle   // Kiểu nốt gốc của một phong cách (để biết "đã chỉnh").
const videoStyleKeyboard = (id: string) =>   // Bàn phím piano có bật sẵn không (Paper không có bàn phím).
function sceneForStyle(id: string, style: StyleConfig, keyboard: Partial<Pick<KeyboardStyle, 'enabled'>> = {}): SceneDocument   // Scene của phong cách `id` với kiểu nốt và bàn phím hiện tại. Trả bản sao mới, không đụng PAPER_SCENE.
const pristineScene = (id: string) =>   // Scene gốc của một phong cách dựng sẵn (không ghi đè theo track): mốc để biết "đã chỉnh" và để quay về gốc.
function withoutTrackOverrides(s: SceneDocument): SceneDocument   // Bản sao scene mà Piano Roll không còn ghi đè theo track. Ghi đè theo track đi theo dự án, không tính là chỉnh…
function withTrackOverrides(s: SceneDocument, tracks: StyleConfig['tracks']): SceneDocument   // Scene `s` mang ghi đè theo track của `tracks` (dùng khi trở lại một phong cách đã chỉnh dở).
```

#### `apps/web/src/lib/widgetFields.ts`

Bảng khai báo mục Thiết lập của từng loại widget (T-73 bổ sung, REQ-UI-13/15, D-57): MỖI thiết lập khai báo MỘT lần ở đây;

```text
type FieldKind
interface FieldDef
interface SectionDef   // Nhóm thiết lập (D-71, T-124): tiêu đề con gấp được trong mục Thiết lập và nhóm cùng tên trên Timeline keyfram…
function withNestedDefaults(type: WidgetType, P0: Obj): Obj
const WIDGET_FIELDS   // Thiết lập của từng loại, theo thứ tự hiển thị. Loại không có thiết lập: không có mặt.
const WIDGET_SECTIONS   // Nhóm thiết lập theo loại widget (D-71). Loại chưa có ở đây: một danh sách phẳng như trước. Ô không thuộc nhóm…
interface FieldGroup   // Một nhóm khi vẽ: `sec` vắng = các ô không thuộc nhóm nào (đứng đầu, không tiêu đề).
function fieldGroups(type: WidgetType): FieldGroup[]   // Chia ô của loại widget thành nhóm theo WIDGET_SECTIONS (ô ngoài nhóm đứng đầu). Thứ tự ô trong nhóm theo WIDG…
const sectionOf = (type: WidgetType, path: string) =>   // Nhóm của một đường dẫn thuộc tính (id nhóm), nếu loại widget có khai báo nhóm.
function sectionOn(s: SectionDef, P: Obj): boolean   // Nhóm đang bật theo thuộc tính hiện tại (nhóm không có công tắc luôn bật).
const SETTINGS_EXEMPT   // Thuộc tính KHÔNG nằm ở mục Thiết lập (kiểu chữ, căn lề ở mục Chữ; vài thuộc tính chưa có giao diện). Test dùn…
const hasWidgetFields = (type: string) =>
function getIn(o: unknown, path: readonly string[]): unknown
function setIn<T extends Obj | unknown[]>(o: T, path: readonly string[], value: unknown): T   // Bản sao có giá trị mới ở `path` (các cấp trên đường đi được sao chép, phần còn lại dùng chung). Chỉ số mảng v…
function fieldChanged(f: FieldDef, P: Obj, R: Obj | undefined): boolean   // Giá trị đang khác mốc tham chiếu (có mốc để quay về).
function resetPatch(f: FieldDef, P: Obj, R: Obj): Obj   // Bản vá `properties` đưa thiết lập về mốc tham chiếu (một khoá cấp trên cùng, đúng dạng `patchWidgetProps`).
function advancedEdited(widget: Pick<WidgetSpec, 'type' | 'trackMappingMode'>, P: Obj, R: Obj | undefined): boolean   // Có thiết lập nâng cao nào của widget khác mốc không (không tính điều kiện hiện, để chấm báo "đã chỉnh nâng ca…
const TRACK_WIDGETS   // Widget đọc số liệu từ các track nên có mục chọn track (Ô chữ ở Cơ bản, còn lại ở Nâng cao).
const usesTracks = (type: WidgetType, P: Obj) =>   // Widget có đọc track với thiết lập đang chọn không: Phổ tần chỉ đọc track khi nguồn là Nốt (T-141), Đường cong…
```

#### `apps/web/src/lib/widgetPreviews.ts`

Ảnh xem trước cho TỪNG loại widget trong menu "Thêm" (T-31): Render Core vẽ widget với dữ liệu mẫu (renderWidgetPreview), bộ đệm theo loại.

```text
const WIDGET_PREVIEW_WIDTH   // Bề rộng ảnh (điểm ảnh): gấp đôi ô hiển thị (80 px) cho màn hình mật độ cao.
function notationPreviewRequest():    // Yêu cầu dựng bản nhạc GIẢ cho ảnh xem trước widget Bản nhạc: vài ô nhịp 4/4 (giai điệu tay phải + bè trầm tay…
function ensureNotationPreview(): Promise<void>   // Dựng bản nhạc giả MỘT lần, tải lười, trong Worker bản nhạc của ứng dụng (không nạp VexFlow lên luồng chính kh…
const cachedWidgetPreview = (type: WidgetType, width = WIDGET_PREVIEW_WIDTH) =>   // Ảnh đã có trong bộ đệm (data URL), hoặc undefined.
function widgetPreview(type: WidgetType, width = WIDGET_PREVIEW_WIDTH): string | undefined   // Dựng (nếu chưa có) và trả ảnh data URL của loại `type`; undefined khi không dựng được. Đồng bộ, vài mili giây…
function queueWidgetPreviews(types: readonly WidgetType[], onEach: (type: WidgetType, url: string) => void, opts: { width?: number; schedule?: (fn: () => void) => unknown; build?: (type: WidgetType, width: number) => string | undefined | Promise<string | undefined> } = {}): () => void   // Dựng lần lượt ảnh của `types` (bỏ qua loại đã có), mỗi lượt một loại rồi `schedule` lượt kế (mặc định setTime…
```

#### `apps/web/src/lib/workspaceStore.ts`

Tự lưu phiên (T-10, REQ-STORAGE-01): bảng `workspace_state` (JSON) + bảng `blobs` (tệp dự án, âm thanh, ảnh nền, phông).

```text
const WORKSPACE_SCHEMA_VERSION
const LOW_STORAGE_BYTES
const AUTOSAVE_DELAY_MS
const CURRENT_ID
interface BlobRef
interface WorkspaceState
interface StoredBlob
type BlobWrite   // `keep` = không đụng tới Blob đã lưu; mảng = thay toàn bộ; `null` = xoá hết (chỉ giữ JSON).
interface Backend
interface StorageEstimate
const isQuotaError = (e: unknown) =>
const freeBytes = (e: StorageEstimate | null | undefined) =>   // Còn trống bao nhiêu byte theo `navigator.storage.estimate()`; không biết thì `Infinity` (không chặn).
const blobSignature = (blobs: BlobRef[]) =>   // Chữ ký của tập Blob: đổi khi thêm/bỏ/đổi tệp. Cùng chữ ký thì không ghi lại Blob (tránh ghi lại âm thanh hàng…
interface Snapshot
interface SaveResult
interface Saver
function createSaver(backend: Backend, now: () => number = Date.now): Saver   // Bộ ghi có nhớ chữ ký Blob đã ghi và quy tắc suy thoái.
interface Restored
async function restoreWorkspace(backend: Backend): Promise<Restored | null>
interface Timers   // Debounce có đồng hồ nhúng vào: `push` hẹn ghi sau `delay` ms kể từ lần gọi cuối; `flush` ghi ngay (đóng thẻ).
function createDebounced<T>(run: (v: T) => void | Promise<unknown>, delay = AUTOSAVE_DELAY_MS, timers: Timers = { set: (f, m) => setTimeout(f, m), clear: (h) => clearTimeout(h as ReturnType<typeof setTimeout>) })
function lazyDexieBackend(dbName?: string): Backend   // Backend nạp Dexie khi dùng lần đầu; giữ nguyên hợp đồng `Backend` nên App không phải đổi cách gọi.
```

#### `apps/web/src/lib/workspaceStyles.ts`

Bản chỉnh dở của từng ô trong cột Video styles, nhớ theo trình duyệt (localStorage) để tải lại trang không mất.

```text
interface WorkspaceStyles
function loadWorkspaceStyles(valid: (tile: string) => boolean): WorkspaceStyles   // `valid(tile)`: ô còn tồn tại (preset đã xoá thì bỏ bản chỉnh dở của nó).
const saveWorkspaceStyles = (w: WorkspaceStyles) =>
```

#### `apps/web/src/main.tsx`

Điểm vào của ứng dụng web: dựng React root với I18nProvider.

#### `apps/web/src/workers/audioPeaks.worker.ts`

Worker tính đỉnh sóng âm (T-08, §6.2.5): nhận PCM mono theo khối, chỉ cộng dồn (min, max) theo ô 512 mẫu, không giữ PCM.

```text
type PeaksIn
type PeaksOut
```

#### `apps/web/src/workers/export.worker.ts`

Export Worker (T-09, REQ-EXPORT-07): dựng derived từ ast + scene, vẽ từng khung bằng renderFrame lên OffscreenCanvas,

#### `apps/web/src/workers/notation.worker.ts`

Worker dựng bản nhạc (D-63): lượng tử + VexFlow engrave chạy ở đây để không chặn giao diện. Một yêu cầu một lần trả lời.

```text
type NotationIn
type NotationOut
```

#### `apps/web/src/workers/parser.worker.ts`

Worker: toàn bộ việc parse chạy ở đây để không chặn giao diện (NFR-PERF). Không có logic parser trong app.

```text
interface ParseRequest
type ParseResponse
```

#### `apps/web/src/workers/psd.worker.ts`

Worker nạp PSD (D-79): ag-psd đọc tệp và từng lớp được mã hoá PNG bằng OffscreenCanvas, ngoài luồng giao diện. Một yêu cầu một lần trả lời.

```text
type PsdIn
type PsdOut
```

#### `apps/web/src/workers/spectrum.worker.ts`

Worker phân tích phổ (T-53): nhận PCM theo khối (mono, hoặc trái + phải khi tệp stereo — T-105), cộng dồn bảng đặc trưng (FFT 2048, dải log) rồi trả về một lần. Không giữ PCM.

```text
type SpectrumIn
type SpectrumOut
```

## 3. Công cụ dòng lệnh và script

- `bin/dawparse.mjs` — CLI kiểm chứng: node bin/dawparse.mjs <file> [--json] [--inventory] [--tempo 128] [--show-muted] [--schema s.json]... [--files dir] [--ref ref.mid]
- `scripts/a11y/run.mjs` — Kiểm trợ năng tự động (M5, G8): axe-core (WCAG 2.0/2.1/2.2 mức A–AA, gồm vùng bấm 24 px `target-size`) trên ứng dụng thật (Vite dev + Chromium),
- `scripts/bundle.mjs` — Bundler ESM tối giản, không phụ thuộc: gộp @dawviz/parser và mọi package con thành MỘT file ES module
- `scripts/check-i18n.mjs` — Kiểm tra danh mục ngôn ngữ trong locales/ (dùng cho cộng tác viên và CI). Xem docs/I18N.md.
- `scripts/chord-kpi/run.mjs` — KPI-06 (OI-05): sinh bộ mẫu hợp âm tự tạo, ghi ra test/fixtures/generated/chord-kpi/ (JSON có đáp án + một tệp .mid mỗi đoạn,
- `scripts/community/antispam.mjs` — Phân loại issue/comment nghi spam. Hàm thuần, không gọi mạng (workflow tự lấy dữ liệu tài khoản rồi truyền vào).
- `scripts/community/build-index.mjs` — T-16: sinh `index.json` (danh mục có băm SHA-256) cho presets/ và assets/, kiểm từng preset bằng preset-check (--community).
- `scripts/community/community.test.mjs` — Test của bộ lọc spam (antispam.mjs) và kiểm DCO (dco-check.mjs), T-39.
- `scripts/community/dco-check.mjs` — Kiểm DCO (D-42): mọi commit trong khoảng base..head phải có dòng "Signed-off-by: Tên <email>".
- `scripts/community/index.test.mjs` — Test của build-index.mjs (T-16): preset hiện có hợp lệ, băm đúng; tài nguyên sai quy tắc bị báo.
- `scripts/community/stage-catalog.mjs` — T-25: chép danh mục đã duyệt vào thư mục phục vụ CÙNG ORIGIN với ứng dụng (CSP connect-src 'self', AD-15 §6.2).
- `scripts/docs-site/assets/app.js` — Giao diện trang tài liệu: đổi sáng/tối, mở menu trên di động, tìm kiếm phía máy khách (chỉ mục nằm trong search-index.js).
- `scripts/docs-site/build.mjs` — Dựng trang web tài liệu tĩnh từ các tệp .md của repo (không phụ thuộc thư viện; chạy offline).
- `scripts/docs-site/markdown.mjs` — Bộ chuyển Markdown → HTML tối giản, không phụ thuộc thư viện. Hỗ trợ đúng phần tài liệu của dự án dùng:
- `scripts/docs-site/markdown.test.mjs` — Test của bộ chuyển Markdown → HTML (tiêu đề/id, inline, bảng, danh sách lồng nhau, khối code, trích dẫn, văn bản tìm kiếm).
- `scripts/docs-site/slug.mjs` — Quy tắc tạo anchor (id) cho heading, giống GitHub: chữ thường, bỏ ký tự đặc biệt/emoji, khoảng trắng → '-'. Dùng chung cho sync-docs và docs site.
- `scripts/e2e/m4-browsers.mjs` — Kiểm tự động M4 (T-10) trên Chromium, Firefox và WebKit: tự lưu phiên (IndexedDB), mở lại sau khi tải lại trang, navigator.storage.estimate, Blob lớn,
- `scripts/e2e/transport-focus.mjs` — Kiểm tay trên Chromium: đang phát, nhấp qua lại ô thời gian và ô vị trí nhạc (không gõ gì), kể cả khi bộ gõ chèn lại đúng chuỗi cũ lúc đổi tiêu điểm
- `scripts/gen-builtin-schemas.mjs` — Sinh packages/binary/src/builtin-schemas.js từ schemas/*.schema.json dựng sẵn (hiện: flp, logic).
- `scripts/gen-font-metrics.mjs` — Sinh bảng độ rộng ký tự (FONT_METRICS) từ CHÍNH các tệp phông đã đóng gói trong apps/web/public/fonts
- `scripts/gen-notation-fonts.mjs` — Sinh apps/web/src/lib/notation/notationFonts.generated.ts (D-63): số đo + đường viền của TẬP CON glyph mà engraver Bản nhạc dùng,
- `scripts/gen-third-party.mjs` — Gom giấy phép của mọi gói chạy trong ứng dụng web (dependencies của apps/web, đệ quy; bỏ @dawviz/* và @types/*)
- `scripts/notation/bench-scroll.mjs` — Đo chế độ Cuộn (SCROLL) so với PAGES của widget Bản nhạc (T-163): thời gian dựng, cỡ layout, bộ nhớ, thời gian primitive mỗi khung.
- `scripts/notation/build-file.mjs` — Thử buildNotation của ứng dụng trên tệp thật (Node).
- `scripts/notation/e2e.mjs` — Kiểm thử tự động trong ứng dụng thật (Vite dev + Chromium): mở dự án, thêm widget Bản nhạc, phát, chụp khung, xuất video ngắn.
- `scripts/notation/grid-stats.mjs` — S2 bước 0: nốt trong tệp thật đã nằm trên lưới nào (đơn vị 960 PPQ).
- `scripts/notation/lib/loadAst.mjs` — Nạp AST thật bằng thư viện parser của repo (công cụ đo Bản nhạc; tệp bên thứ ba không commit).
- `scripts/notation/make-short-mid.mjs` — Sinh scripts/notation/out/short.mid: 8 ô 4/4 ở 100 BPM (~19 s), tay phải giai điệu (móc đơn, liên ba, nốt nối qua vạch nhịp), tay trái hợp âm.
- `scripts/notation/quantize-check.mjs` — Lượng tử hoá trên tệp thật; đo lỗi cấu trúc, sai số điểm bắt đầu, thời gian chạy.
- `scripts/perf/frame-bench.ts` — Trang đo thời gian khung hình (T-27, SPIKE-5). Tách layoutFrame (tính toán thuần) với renderFrame (tính + vẽ Canvas 2D) và đồng bộ GPU (getImageData 1 px).
- `scripts/perf/run.mjs` — Đo thời gian khung hình trong trình duyệt thật (T-27, SPIKE-5). Không phải mã ứng dụng, không vào bản build.
- `scripts/preset-check/check.mjs` — Kiểm preset cộng đồng (T-31, EXPRESSIONS §6.2, COMMUNITY-CONTENT §3): hàm thuần `checkPreset` + CLI. Không cần mạng, không có secret: chạy được trong CI
- `scripts/preset-check/check.test.mjs` — Test của checkPreset (T-31): preset dựng sẵn và preset cộng đồng hợp lệ đạt; giấy phép, URL ngoài, biểu thức lỗi, khoá nguy hiểm, tên tệp bị chặn.
- `scripts/preset-check/cli.mjs` — npm run preset:check -- [--community] [--preview <ra.png|ra.gif|thư mục>] [--embed-preview] [--preview-format png|gif] [--preview-width N] [--known <thư mục>] [--json <tệp>] <tệp.…
- `scripts/preset-check/encoders.test.mjs` — Test bộ mã hoá PNG/GIF của preset:check --preview (T-31): đọc lại bằng bộ giải độc lập.
- `scripts/preset-check/gif.mjs` — Mã hoá GIF động (Node, không phụ thuộc): lượng tử hoá cắt trung vị (median cut) một bảng màu chung ≤ 256 màu cho cả đoạn, LZW chuẩn GIF89a, lặp vô hạn.
- `scripts/preset-check/png.mjs` — Mã hoá PNG RGBA 8 bit từ điểm ảnh (Node, không phụ thuộc): cùng điểm ảnh → cùng byte, nên băm SHA-256 của PNG ổn định giữa các lần chạy. Dùng cho preset:check --preview.
- `scripts/preset-check/preview.mjs` — Ảnh xem trước cho preset:check (T-31): PNG (hoặc GIF 2–3 s) vẽ bằng ĐÚNG Render Core của ứng dụng, chạy trong Chromium của Playwright (cần có sẵn; không thêm phụ thuộc).
- `scripts/preset-check/preview.test.mjs` — Test ảnh xem trước của preset:check (T-31): nguồn vẽ, kiểm trùng băm tài nguyên và ảnh; dựng thật cần Chromium của Playwright (không có thì bỏ qua).
- `scripts/preset-check/skill.test.mjs` — Skill dawviz cho AI agent (T-113): SKILL.md đúng chuẩn, preset mẫu qua bộ kiểm cộng đồng, tài liệu API liệt kê đủ hàm của window.dawviz.
- `scripts/references/shot.mjs` — Chụp khung xem trước của một preset scene ở các mốc thời gian, để đặt cạnh khung tham chiếu (references/frames). Không vào bản build.
- `scripts/rewrite-imports.mjs` — Công cụ một lần: viết lại import tương đối giữa các package khi tách monorepo.
- `scripts/split_doc.py` — Tách tài liệu Markdown (SRS/SDD/TDD...) thành các mảnh nhỏ để đưa cho AI tham chiếu.
- `scripts/sync-docs.mjs` — Đồng bộ "hệ thống ngữ cảnh AI" của repo và kiểm tra liên kết. Không phụ thuộc thư viện ngoài (Node >= 18; split dùng python3).

## 4. Tệp test

- `apps/web/src/lib/agentApi.test.ts`
- `apps/web/src/lib/animDiff.test.ts`
- `apps/web/src/lib/animateFields.test.ts`
- `apps/web/src/lib/ase.test.ts`
- `apps/web/src/lib/audioAsset.test.ts`
- `apps/web/src/lib/audioEngine.test.ts`
- `apps/web/src/lib/audioLength.test.ts`
- `apps/web/src/lib/audioMap.test.ts`
- `apps/web/src/lib/audioPeaks.test.ts`
- `apps/web/src/lib/backgroundImage.test.ts`
- `apps/web/src/lib/barPosText.test.ts`
- `apps/web/src/lib/barcode.test.ts`
- `apps/web/src/lib/calibrationRunner.test.ts`
- `apps/web/src/lib/clock.test.ts`
- `apps/web/src/lib/color.test.ts`
- `apps/web/src/lib/csp.test.ts`
- `apps/web/src/lib/designRules.test.ts`
- `apps/web/src/lib/device.test.ts`
- `apps/web/src/lib/docSnapshot.test.ts`
- `apps/web/src/lib/easeCurve.test.ts`
- `apps/web/src/lib/editorGeometry.test.ts`
- `apps/web/src/lib/elementFields.test.ts`
- `apps/web/src/lib/exportClient.test.ts`
- `apps/web/src/lib/exportDiagnostics.test.ts`
- `apps/web/src/lib/exportEngine.test.ts`
- `apps/web/src/lib/exportFastStart.test.ts`
- `apps/web/src/lib/exportLock.test.ts`
- `apps/web/src/lib/exportPlan.test.ts`
- `apps/web/src/lib/exportStats.test.ts`
- `apps/web/src/lib/exprAssist.test.ts`
- `apps/web/src/lib/exprGuard.test.ts`
- `apps/web/src/lib/externalMidi.test.ts`
- `apps/web/src/lib/flip.test.ts`
- `apps/web/src/lib/frameWatchdog.test.ts`
- `apps/web/src/lib/graphEditor.test.ts`
- `apps/web/src/lib/graphOps.test.ts`
- `apps/web/src/lib/historyLabels.test.ts`
- `apps/web/src/lib/keyTime.test.ts`
- `apps/web/src/lib/latencyCalibration.test.ts`
- `apps/web/src/lib/layerKeys.test.ts`
- `apps/web/src/lib/layerName.test.ts`
- `apps/web/src/lib/layerScenes.test.ts`
- `apps/web/src/lib/layerTimeline.test.ts`
- `apps/web/src/lib/library.test.ts`
- `apps/web/src/lib/masterClock.test.ts`
- `apps/web/src/lib/menuPlacement.test.ts`
- `apps/web/src/lib/notation.test.ts`
- `apps/web/src/lib/notationFont.test.ts`
- `apps/web/src/lib/noteTransitionEdit.test.ts`
- `apps/web/src/lib/numberInput.test.ts`
- `apps/web/src/lib/optionLayout.test.ts`
- `apps/web/src/lib/palette.test.ts`
- `apps/web/src/lib/panelLayout.test.ts`
- `apps/web/src/lib/parserClient.test.ts`
- `apps/web/src/lib/penPath.test.ts`
- `apps/web/src/lib/pitchText.test.ts`
- `apps/web/src/lib/playback.test.ts`
- `apps/web/src/lib/pngSequence.test.ts`
- `apps/web/src/lib/prefs.test.ts`
- `apps/web/src/lib/presetDrag.test.ts`
- `apps/web/src/lib/presetFile.test.ts`
- `apps/web/src/lib/presetPack.test.ts`
- `apps/web/src/lib/presetPackAssets.test.ts`
- `apps/web/src/lib/problems.test.ts`
- `apps/web/src/lib/projectPack.test.ts`
- `apps/web/src/lib/psdImport.test.ts`
- `apps/web/src/lib/quickMusic.test.ts`
- `apps/web/src/lib/sceneNotation.test.ts`
- `apps/web/src/lib/session.test.ts`
- `apps/web/src/lib/sessionAssets.test.ts`
- `apps/web/src/lib/settingsSearch.test.ts`
- `apps/web/src/lib/spectrumClient.test.ts`
- `apps/web/src/lib/store.test.ts`
- `apps/web/src/lib/tempoRows.test.ts`
- `apps/web/src/lib/textRef.test.ts`
- `apps/web/src/lib/textStyles.test.ts`
- `apps/web/src/lib/textTemplates.test.ts`
- `apps/web/src/lib/theme.test.ts`
- `apps/web/src/lib/timeText.test.ts`
- `apps/web/src/lib/timeline.test.ts`
- `apps/web/src/lib/timelineRows.test.ts`
- `apps/web/src/lib/toTextBox.test.ts`
- `apps/web/src/lib/trackRanges.test.ts`
- `apps/web/src/lib/undoKeys.test.ts`
- `apps/web/src/lib/usePref.test.ts`
- `apps/web/src/lib/useStageWidth.test.ts`
- `apps/web/src/lib/userPresets.test.ts`
- `apps/web/src/lib/widgetFields.test.ts`
- `apps/web/src/lib/widgetPreviews.test.ts`
- `apps/web/src/lib/workspaceStore.test.ts`
- `apps/web/test/addMenuPreview.test.tsx`
- `apps/web/test/app.test.tsx`
- `apps/web/test/barcode.test.tsx`
- `apps/web/test/compactNotice.test.tsx`
- `apps/web/test/components.test.tsx`
- `apps/web/test/confirmDialog.test.tsx`
- `apps/web/test/elementAnim.test.tsx`
- `apps/web/test/exprEditor.test.tsx`
- `apps/web/test/exprOff.test.tsx`
- `apps/web/test/frameTimeout.test.tsx`
- `apps/web/test/graphHandles.test.tsx`
- `apps/web/test/layerMenu.test.tsx`
- `apps/web/test/layerRangeSelect.test.tsx`
- `apps/web/test/layerTimelineKeys.test.tsx`
- `apps/web/test/library.test.tsx`
- `apps/web/test/noteTransitionEditor.test.tsx`
- `apps/web/test/optionField.test.tsx`
- `apps/web/test/packPreviewDialog.test.tsx`
- `apps/web/test/pianoRollLook.test.tsx`
- `apps/web/test/placeStyle.test.tsx`
- `apps/web/test/previewAtTime.test.tsx`
- `apps/web/test/sceneRow.test.tsx`
- `apps/web/test/sceneStrip.test.tsx`
- `apps/web/test/sharePreset.test.tsx`
- `apps/web/test/spectrumPathPicker.test.tsx`
- `apps/web/test/textStyles.test.tsx`
- `apps/web/test/uiPolish.test.tsx`
- `packages/expr/test/expr.test.ts`
- `packages/render-core/test/animate-scale.test.ts`
- `packages/render-core/test/animation.test.ts`
- `packages/render-core/test/audioFeatures.test.ts`
- `packages/render-core/test/automation-lanes.test.ts`
- `packages/render-core/test/background.test.ts`
- `packages/render-core/test/barpages.test.ts`
- `packages/render-core/test/blend.test.ts`
- `packages/render-core/test/bounce.test.ts`
- `packages/render-core/test/camera.test.ts`
- `packages/render-core/test/chord-consistency.test.ts`
- `packages/render-core/test/chord-kpi.test.ts`
- `packages/render-core/test/clone.test.ts`
- `packages/render-core/test/color.test.ts`
- `packages/render-core/test/comp.test.ts`
- `packages/render-core/test/curve.test.ts`
- `packages/render-core/test/dashboard.test.ts`
- `packages/render-core/test/effects.test.ts`
- `packages/render-core/test/elements.test.ts`
- `packages/render-core/test/expr.test.ts`
- `packages/render-core/test/exprLayers.test.ts`
- `packages/render-core/test/fonts.test.ts`
- `packages/render-core/test/glow.test.ts`
- `packages/render-core/test/hud.test.ts`
- `packages/render-core/test/inert-props.test.ts`
- `packages/render-core/test/insight.test.ts`
- `packages/render-core/test/keyHall.test.ts`
- `packages/render-core/test/legacy.test.ts`
- `packages/render-core/test/lufs.test.ts`
- `packages/render-core/test/matte.test.ts`
- `packages/render-core/test/motion.test.ts`
- `packages/render-core/test/musicAnalysis.test.ts`
- `packages/render-core/test/notation.test.ts`
- `packages/render-core/test/note-gradient.test.ts`
- `packages/render-core/test/noteGrid.test.ts`
- `packages/render-core/test/packPreview.test.ts`
- `packages/render-core/test/paper.test.ts`
- `packages/render-core/test/parenting.test.ts`
- `packages/render-core/test/particles.test.ts`
- `packages/render-core/test/pianoroll-custom.test.ts`
- `packages/render-core/test/placeholders.test.ts`
- `packages/render-core/test/preset.test.ts`
- `packages/render-core/test/presets.test.ts`
- `packages/render-core/test/render-core.test.ts`
- `packages/render-core/test/rotate.test.ts`
- `packages/render-core/test/rough.test.ts`
- `packages/render-core/test/scene.test.ts`
- `packages/render-core/test/shape.test.ts`
- `packages/render-core/test/snap.test.ts`
- `packages/render-core/test/spectrum.test.ts`
- `packages/render-core/test/stems.test.ts`
- `packages/render-core/test/textAnimator.test.ts`
- `packages/render-core/test/textBoxLines.test.ts`
- `packages/render-core/test/typography.test.ts`
- `packages/render-core/test/vectorscope.test.ts`
- `packages/render-core/test/visibility.test.ts`
- `packages/render-core/test/widgetPreview.test.ts`
- `packages/render-core/test/widgetmotion.test.ts`
- `test/als.test.js`
- `test/binary-closed.test.js`
- `test/binary.test.js`
- `test/cubase.test.js`
- `test/cues-automation.test.js`
- `test/dawproject.test.js`
- `test/detect-bundle.test.js`
- `test/flp.test.js`
- `test/i18n.test.js`
- `test/logic.test.js`
- `test/midi-alp.test.js`
- `test/protools.test.js`
- `test/rpp.test.js`

<!-- 11 thư mục src, 2711 ký hiệu công khai -->
