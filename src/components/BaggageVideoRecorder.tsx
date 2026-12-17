import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Download,
  RefreshCw,
  RotateCcw,
  Square,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { MAX_QUOTE_VIDEO_BYTES } from '../services/transportService';

const MAX_DURATION_SECONDS = 180;
const RECORDING_SAFE_BYTE_LIMIT = MAX_QUOTE_VIDEO_BYTES - 350_000;

export interface RecordedBaggageVideo {
  fileName: string;
  file: File;
  previewUrl: string;
  durationSec?: number;
  source: 'camera' | 'file';
}

interface BaggageVideoRecorderProps {
  videoFileName: string;
  onVideoChange: (video: RecordedBaggageVideo | null) => void;
}

function getPreferredMimeType(): { mimeType: string; ext: string } {
  if (typeof MediaRecorder === 'undefined') {
    return { mimeType: '', ext: 'webm' };
  }
  const candidates = [
    { mimeType: 'video/mp4;codecs=avc1,mp4a.40.2', ext: 'mp4' },
    { mimeType: 'video/mp4', ext: 'mp4' },
    { mimeType: 'video/webm;codecs=vp9,opus', ext: 'webm' },
    { mimeType: 'video/webm;codecs=vp8,opus', ext: 'webm' },
    { mimeType: 'video/webm', ext: 'webm' },
  ];
  for (const item of candidates) {
    if (MediaRecorder.isTypeSupported(item.mimeType)) {
      return item;
    }
  }
  return { mimeType: '', ext: 'webm' };
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} Ko`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} Mo`;
}

export function BaggageVideoRecorder({
  videoFileName,
  onVideoChange,
}: BaggageVideoRecorderProps) {
  const [mode, setMode] = useState<'idle' | 'camera' | 'recording' | 'preview'>('idle');
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [startingCamera, setStartingCamera] = useState(false);
  const [recordedVideo, setRecordedVideo] = useState<RecordedBaggageVideo | null>(null);

  const liveVideoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordedBytesRef = useRef<number>(0);
  const timerRef = useRef<number | null>(null);
  const elapsedRef = useRef<number>(0);
  const previewUrlRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const nativeCameraInputRef = useRef<HTMLInputElement | null>(null);

  const stopTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (liveVideoRef.current) {
      liveVideoRef.current.srcObject = null;
    }
  }, []);

  const revokePreview = useCallback(() => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopTimer();
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        try {
          recorderRef.current.stop();
        } catch {
          // ignore cleanup error
        }
      }
      stopStream();
      revokePreview();
    };
  }, [stopTimer, stopStream, revokePreview]);

  // Empêche le défilement de la page lorsque la caméra plein écran est ouverte
  useEffect(() => {
    const isCameraOpen = mode === 'camera' || mode === 'recording';
    if (!isCameraOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mode]);

  // Attache le flux caméra dès que le lecteur plein écran est monté
  useEffect(() => {
    if ((mode === 'camera' || mode === 'recording') && liveVideoRef.current && streamRef.current) {
      liveVideoRef.current.srcObject = streamRef.current;
      liveVideoRef.current.play().catch(() => {
        // Auto-play géré par muted + playsInline
      });
    }
  }, [mode]);

  const openCamera = useCallback(
    async (targetFacing: 'environment' | 'user' = facingMode) => {
      setCameraError(null);

      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices?.getUserMedia ||
        typeof MediaRecorder === 'undefined'
      ) {
        setCameraError(
          "Caméra intégrée indisponible sur ce navigateur. Utilisez la caméra de l'appareil."
        );
        return;
      }

      setStartingCamera(true);
      stopTimer();
      stopStream();

      try {
        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: { ideal: targetFacing },
              width: { ideal: 640 },
              height: { ideal: 480 },
            },
            audio: true,
          });
        } catch {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: { ideal: targetFacing },
              width: { ideal: 640 },
              height: { ideal: 480 },
            },
            audio: false,
          });
        }

        streamRef.current = stream;
        setFacingMode(targetFacing);
        setElapsedSec(0);
        elapsedRef.current = 0;
        setMode('camera');
      } catch (err) {
        const isDenied =
          err instanceof DOMException &&
          (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError');
        setCameraError(
          isDenied
            ? 'Accès caméra refusé. Autorisez la caméra ou ouvrez celle de votre appareil.'
            : "Caméra inaccessible. Ouvrez la caméra de l'appareil ou importez une vidéo."
        );
        setMode(recordedVideo ? 'preview' : 'idle');
      } finally {
        setStartingCamera(false);
      }
    },
    [facingMode, recordedVideo, stopStream, stopTimer]
  );

  const stopRecording = useCallback(() => {
    stopTimer();
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    }
  }, [stopTimer]);

  const startRecording = () => {
    const stream = streamRef.current;
    if (!stream) return;

    setCameraError(null);
    chunksRef.current = [];
    recordedBytesRef.current = 0;
    elapsedRef.current = 0;
    setElapsedSec(0);

    const { mimeType, ext } = getPreferredMimeType();
    let recorder: MediaRecorder;
    try {
      recorder = mimeType
        ? new MediaRecorder(stream, {
            mimeType,
            videoBitsPerSecond: 380_000,
            audioBitsPerSecond: 40_000,
          })
        : new MediaRecorder(stream, {
            videoBitsPerSecond: 380_000,
            audioBitsPerSecond: 40_000,
          });
    } catch {
      try {
        recorder = mimeType
          ? new MediaRecorder(stream, { mimeType })
          : new MediaRecorder(stream);
      } catch {
        recorder = new MediaRecorder(stream);
      }
    }

    recorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        chunksRef.current.push(event.data);
        recordedBytesRef.current += event.data.size;
        if (
          recordedBytesRef.current >= RECORDING_SAFE_BYTE_LIMIT &&
          recorder.state === 'recording'
        ) {
          stopRecording();
        }
      }
    };

    recorder.onstop = () => {
      stopTimer();
      const recordedMime = recorder.mimeType || mimeType || 'video/webm';
      const blob = new Blob(chunksRef.current, { type: recordedMime });
      stopStream();

      if (blob.size === 0) {
        setCameraError('Vidéo vide. Veuillez réessayer.');
        setMode('idle');
        return;
      }

      if (blob.size > MAX_QUOTE_VIDEO_BYTES) {
        setCameraError(
          'La vidéo dépasse 12 Mo. Enregistrez une vidéo un peu plus courte.'
        );
        setMode('idle');
        return;
      }

      const now = new Date();
      const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
        now.getDate()
      ).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}h${String(
        now.getMinutes()
      ).padStart(2, '0')}`;
      const finalExt = recordedMime.includes('mp4') ? 'mp4' : ext;
      const fileName = `bagages_${stamp}.${finalExt}`;
      const file = new File([blob], fileName, { type: recordedMime });

      revokePreview();
      const previewUrl = URL.createObjectURL(blob);
      previewUrlRef.current = previewUrl;

      const nextVideo: RecordedBaggageVideo = {
        fileName,
        file,
        previewUrl,
        durationSec: Math.max(1, elapsedRef.current),
        source: 'camera',
      };
      setRecordedVideo(nextVideo);
      onVideoChange(nextVideo);
      setMode('preview');
    };

    recorderRef.current = recorder;
    recorder.start(250);
    setMode('recording');

    timerRef.current = window.setInterval(() => {
      elapsedRef.current += 1;
      setElapsedSec(elapsedRef.current);
      if (elapsedRef.current >= MAX_DURATION_SECONDS) {
        stopRecording();
      }
    }, 1000);
  };

  const handleCloseCamera = useCallback(() => {
    stopTimer();
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.onstop = null;
      try {
        recorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    stopStream();
    setMode(recordedVideo ? 'preview' : 'idle');
  }, [recordedVideo, stopStream, stopTimer]);

  // Fermer avec Échap lorsqu'on n'est pas en cours d'enregistrement
  useEffect(() => {
    if (mode !== 'camera') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleCloseCamera();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, handleCloseCamera]);

  const handleSwitchCamera = () => {
    const nextFacing = facingMode === 'environment' ? 'user' : 'environment';
    void openCamera(nextFacing);
  };

  const handleFilePicked = (file: File | undefined, source: 'camera' | 'file') => {
    if (!file) return;
    if (file.size > MAX_QUOTE_VIDEO_BYTES) {
      setCameraError(
        `Cette vidéo (${formatSize(file.size)}) dépasse la limite de 12 Mo. Filmez une courte vidéo ou choisissez un fichier plus léger.`
      );
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (nativeCameraInputRef.current) nativeCameraInputRef.current.value = '';
      return;
    }
    setCameraError(null);
    stopTimer();
    stopStream();
    revokePreview();

    const previewUrl = URL.createObjectURL(file);
    previewUrlRef.current = previewUrl;

    const nextVideo: RecordedBaggageVideo = {
      fileName: file.name,
      file,
      previewUrl,
      source,
    };
    setRecordedVideo(nextVideo);
    onVideoChange(nextVideo);
    setMode('preview');
  };

  const handleClearVideo = () => {
    stopTimer();
    stopStream();
    revokePreview();
    setRecordedVideo(null);
    onVideoChange(null);
    setMode('idle');
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (nativeCameraInputRef.current) nativeCameraInputRef.current.value = '';
  };

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="font-label text-sm font-semibold text-light-on-surface">
          Vidéo des bagages
        </span>
        <span className="font-label text-xs text-light-on-surface-variant">Max 3 min</span>
      </div>

      {/* Inputs cachés pour import de fichier ou caméra native mobile */}
      <input
        ref={fileInputRef}
        id="devis-video"
        type="file"
        accept="video/*"
        className="sr-only"
        onChange={(e) => handleFilePicked(e.target.files?.[0], 'file')}
      />
      <input
        ref={nativeCameraInputRef}
        type="file"
        accept="video/*"
        capture="environment"
        className="sr-only"
        onChange={(e) => handleFilePicked(e.target.files?.[0], 'camera')}
      />

      {/* État initial compact */}
      {mode === 'idle' && (
        <div className="flex flex-col sm:flex-row flex-wrap gap-2.5">
          <button
            type="button"
            disabled={startingCamera}
            onClick={() => void openCamera('environment')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-brand-navy text-brand-white font-label text-sm font-semibold hover:bg-light-primary-container disabled:opacity-60 transition-colors cursor-pointer"
          >
            <Camera className="w-4 h-4 text-brand-gold shrink-0" aria-hidden="true" />
            <span>{startingCamera ? 'Ouverture…' : 'Filmer mes bagages'}</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-sm font-semibold hover:bg-light-surface-container transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4 text-light-secondary shrink-0" aria-hidden="true" />
            <span>Importer une vidéo</span>
          </button>

          {videoFileName && !recordedVideo && (
            <span className="self-center font-body text-xs text-light-secondary font-medium">
              {videoFileName}
            </span>
          )}
        </div>
      )}

      {/* Caméra plein écran pour filmer confortablement sur mobile, tablette et ordinateur */}
      {(mode === 'camera' || mode === 'recording') && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Caméra d'enregistrement des bagages"
          className="fixed inset-0 z-50 bg-black flex flex-col"
        >
          {/* Flux vidéo plein écran */}
          <div className="relative flex-1 min-h-0 w-full overflow-hidden bg-black">
            <video
              ref={liveVideoRef}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-cover"
            />

            {/* Barre supérieure flottante */}
            <div className="absolute top-0 inset-x-0 p-4 sm:p-5 bg-gradient-to-b from-black/70 via-black/30 to-transparent flex items-center justify-between gap-3">
              {mode === 'recording' ? (
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-light-error text-brand-white font-label text-sm font-bold shadow-lg">
                  <span className="w-2.5 h-2.5 rounded-full bg-brand-white animate-pulse" />
                  <span className="tabular-nums">
                    {formatDuration(elapsedSec)} / {formatDuration(MAX_DURATION_SECONDS)}
                  </span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-navy/85 border border-brand-gold/60 text-brand-white font-label text-xs sm:text-sm font-semibold">
                  <Camera className="w-4 h-4 text-brand-gold" aria-hidden="true" />
                  <span>Filmer vos bagages</span>
                </div>
              )}

              <div className="flex items-center gap-2.5">
                {mode === 'camera' && (
                  <button
                    type="button"
                    onClick={handleSwitchCamera}
                    aria-label="Changer de caméra"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-brand-navy/85 border border-brand-white/25 text-brand-white font-label text-xs sm:text-sm font-semibold hover:border-brand-gold transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4 text-brand-gold" aria-hidden="true" />
                    <span className="hidden sm:inline">Inverser</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleCloseCamera}
                  aria-label="Fermer la caméra"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-brand-navy/85 border border-brand-white/25 text-brand-white hover:border-brand-gold transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Barre de contrôle inférieure ergonomique */}
          <div className="shrink-0 bg-brand-navy/95 border-t border-brand-gold/30 px-6 py-5 pb-7 sm:py-6 flex flex-col items-center gap-2.5">
            {mode === 'camera' ? (
              <>
                <button
                  type="button"
                  onClick={startRecording}
                  aria-label="Démarrer l'enregistrement vidéo"
                  className="group inline-flex items-center justify-center w-16 h-16 rounded-full border-4 border-brand-white bg-transparent p-1.5 hover:border-brand-gold transition-colors cursor-pointer"
                >
                  <span className="w-full h-full rounded-full bg-light-error group-hover:scale-95 transition-transform" />
                </button>
                <span className="font-label text-xs font-semibold text-brand-white">
                  Appuyez pour démarrer
                </span>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={stopRecording}
                  aria-label="Arrêter l'enregistrement vidéo"
                  className="inline-flex items-center justify-center w-16 h-16 rounded-full border-4 border-brand-gold bg-light-error text-brand-white shadow-lg hover:opacity-95 transition-opacity cursor-pointer"
                >
                  <Square className="w-6 h-6 fill-current" aria-hidden="true" />
                </button>
                <span className="font-label text-xs font-semibold text-brand-gold">
                  Appuyez pour arrêter
                </span>
              </>
            )}
          </div>
        </div>
      )}

      {/* Aperçu généreux après enregistrement ou import */}
      {mode === 'preview' && recordedVideo && (
        <div className="rounded-lg overflow-hidden border border-brand-gold/60 bg-light-surface-container-low">
          <div className="bg-black w-full h-[300px] sm:h-[380px]">
            <video
              src={recordedVideo.previewUrl}
              controls
              playsInline
              className="w-full h-full object-contain"
            />
          </div>

          <div className="p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <CheckCircle2 className="w-4 h-4 text-light-secondary shrink-0" aria-hidden="true" />
              <span className="font-label text-xs sm:text-sm font-semibold text-light-on-surface truncate">
                {recordedVideo.fileName}
              </span>
              <span className="font-label text-xs text-light-on-surface-variant tabular-nums shrink-0">
                (
                {recordedVideo.durationSec
                  ? `${recordedVideo.durationSec >= 60 ? formatDuration(recordedVideo.durationSec) : `${recordedVideo.durationSec} s`} · `
                  : ''}
                {formatSize(recordedVideo.file.size)})
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void openCamera(facingMode)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-brand-navy text-brand-white font-label text-xs font-semibold hover:bg-light-primary-container transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-brand-gold" aria-hidden="true" />
                <span>Refilmer</span>
              </button>

              <a
                href={recordedVideo.previewUrl}
                download={recordedVideo.fileName}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-xs font-semibold hover:bg-light-surface-container transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-light-secondary" aria-hidden="true" />
                <span>Télécharger</span>
              </a>

              <button
                type="button"
                onClick={handleClearVideo}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-error/30 bg-light-error/5 text-light-error font-label text-xs font-semibold hover:bg-light-error/10 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Supprimer</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Erreur caméra + secours natif */}
      {cameraError && (
        <div className="rounded border border-brand-gold/50 bg-light-secondary-container/40 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
          <p className="font-body text-xs text-light-on-surface">{cameraError}</p>
          <button
            type="button"
            onClick={() => nativeCameraInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-brand-navy text-brand-white font-label text-xs font-semibold hover:bg-light-primary-container transition-colors cursor-pointer shrink-0"
          >
            <Camera className="w-3.5 h-3.5 text-brand-gold" aria-hidden="true" />
            <span>Caméra de l&apos;appareil</span>
          </button>
        </div>
      )}
    </div>
  );
}
