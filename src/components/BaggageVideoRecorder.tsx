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
  Video,
  X,
} from 'lucide-react';

const MAX_DURATION_SECONDS = 60;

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

  // Attache le flux caméra dès que le lecteur live est monté
  useEffect(() => {
    if ((mode === 'camera' || mode === 'recording') && liveVideoRef.current && streamRef.current) {
      liveVideoRef.current.srcObject = streamRef.current;
      liveVideoRef.current.play().catch(() => {
        // Auto-play déjà géré par muted + playsInline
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
          "La caméra intégrée n'est pas prise en charge par ce navigateur. Utilisez le bouton « Caméra de l'appareil » ou importez une vidéo."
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
              width: { ideal: 1280 },
              height: { ideal: 720 },
            },
            audio: true,
          });
        } catch {
          // Fallback sans micro si l'audio est indisponible ou refusé
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: { ideal: targetFacing },
              width: { ideal: 1280 },
              height: { ideal: 720 },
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
            ? "Accès à la caméra refusé. Autorisez la caméra dans votre navigateur ou utilisez la caméra de l'appareil ci-dessous."
            : "Impossible d'accéder à la caméra sur cet appareil. Vous pouvez utiliser la caméra native ou importer une vidéo."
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
    elapsedRef.current = 0;
    setElapsedSec(0);

    const { mimeType, ext } = getPreferredMimeType();
    let recorder: MediaRecorder;
    try {
      recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
    } catch {
      recorder = new MediaRecorder(stream);
    }

    recorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        chunksRef.current.push(event.data);
      }
    };

    recorder.onstop = () => {
      stopTimer();
      const recordedMime = recorder.mimeType || mimeType || 'video/webm';
      const blob = new Blob(chunksRef.current, { type: recordedMime });
      stopStream();

      if (blob.size === 0) {
        setCameraError("L'enregistrement vidéo est vide. Veuillez réessayer.");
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

  const handleCloseCamera = () => {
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
  };

  const handleSwitchCamera = () => {
    const nextFacing = facingMode === 'environment' ? 'user' : 'environment';
    void openCamera(nextFacing);
  };

  const handleFilePicked = (file: File | undefined, source: 'camera' | 'file') => {
    if (!file) return;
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
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="font-label text-sm font-semibold text-light-on-surface">
          Vidéo de vos bagages / chargement
        </span>
        <span className="font-label text-xs font-medium text-light-secondary">Facultatif</span>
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

      {/* État initial : choix entre filmer directement sur le site ou importer une vidéo */}
      {mode === 'idle' && (
        <div className="rounded-md border border-dashed border-light-outline-variant bg-light-surface-container-low p-4 sm:p-5 flex flex-col gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded bg-brand-navy text-brand-gold flex items-center justify-center shrink-0">
              <Video className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="font-label text-sm font-semibold text-light-on-surface">
                Filmez directement vos bagages ou joignez une courte vidéo
              </span>
              <span className="font-body text-sm text-light-on-surface-variant">
                Montrez vos valises, meubles ou cartons en quelques secondes pour obtenir un devis
                plus précis (jusqu&apos;à {MAX_DURATION_SECONDS} s).
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap gap-2.5">
            <button
              type="button"
              disabled={startingCamera}
              onClick={() => void openCamera('environment')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-brand-navy text-brand-white font-label text-sm font-semibold hover:bg-light-primary-container disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Camera className="w-4 h-4 text-brand-gold shrink-0" aria-hidden="true" />
              <span>{startingCamera ? 'Ouverture de la caméra…' : 'Filmer mes bagages'}</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-sm font-semibold hover:bg-light-surface-container transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4 text-light-secondary shrink-0" aria-hidden="true" />
              <span>Importer une vidéo</span>
            </button>
          </div>

          {videoFileName && !recordedVideo && (
            <p className="font-body text-xs text-light-secondary font-medium">
              Vidéo jointe : {videoFileName}
            </p>
          )}
        </div>
      )}

      {/* Mode caméra en direct / enregistrement intégré au site */}
      {(mode === 'camera' || mode === 'recording') && (
        <div className="rounded-lg overflow-hidden border-2 border-brand-gold/70 bg-brand-navy shadow-md">
          <div className="relative aspect-video bg-black overflow-hidden">
            <video
              ref={liveVideoRef}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-cover"
            />

            {/* Bandeau supérieur sur l'aperçu caméra */}
            <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
              {mode === 'recording' ? (
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-light-error text-brand-white font-label text-xs font-bold shadow">
                  <span className="w-2 h-2 rounded-full bg-brand-white animate-pulse" />
                  <span className="tabular-nums">
                    REC · {formatDuration(elapsedSec)} / {formatDuration(MAX_DURATION_SECONDS)}
                  </span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-navy/80 border border-brand-gold/50 text-brand-white font-label text-xs font-semibold">
                  <Camera className="w-3.5 h-3.5 text-brand-gold" aria-hidden="true" />
                  <span>Caméra prête</span>
                </div>
              )}

              <div className="flex items-center gap-2">
                {mode === 'camera' && (
                  <button
                    type="button"
                    onClick={handleSwitchCamera}
                    aria-label="Changer de caméra (avant / arrière)"
                    title="Changer de caméra"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-brand-navy/85 border border-brand-white/25 text-brand-white font-label text-xs font-semibold hover:border-brand-gold transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-brand-gold" aria-hidden="true" />
                    <span className="hidden sm:inline">Inverser</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleCloseCamera}
                  aria-label="Fermer la caméra"
                  className="inline-flex items-center justify-center w-8 h-8 rounded bg-brand-navy/85 border border-brand-white/25 text-brand-white hover:border-brand-gold transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Contrôles d'enregistrement */}
          <div className="px-4 py-3.5 bg-brand-navy flex flex-wrap items-center justify-between gap-3">
            <p className="font-body text-xs text-light-on-primary-container">
              {mode === 'recording'
                ? 'Filmez lentement l’ensemble de vos bagages ou meubles, puis cliquez sur Arrêter.'
                : 'Cadrez vos bagages puis appuyez sur Démarrer pour filmer.'}
            </p>

            <div className="flex items-center gap-2.5">
              {mode === 'camera' ? (
                <button
                  type="button"
                  onClick={startRecording}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-brand-gold text-on-brand-gold font-label text-sm font-bold hover:brightness-105 transition-all cursor-pointer"
                >
                  <span className="w-3 h-3 rounded-full bg-light-error" aria-hidden="true" />
                  <span>Démarrer l&apos;enregistrement</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopRecording}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-light-error text-brand-white font-label text-sm font-bold hover:opacity-95 transition-opacity cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  <span>Arrêter la vidéo</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mode aperçu après enregistrement ou import */}
      {mode === 'preview' && recordedVideo && (
        <div className="rounded-lg overflow-hidden border border-brand-gold/60 bg-light-surface-container-low">
          <div className="bg-black aspect-video">
            <video
              src={recordedVideo.previewUrl}
              controls
              playsInline
              className="w-full h-full object-contain"
            />
          </div>

          <div className="p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <CheckCircle2 className="w-4 h-4 text-light-secondary shrink-0" aria-hidden="true" />
                <span className="font-label text-sm font-semibold text-light-on-surface truncate">
                  {recordedVideo.fileName}
                </span>
              </div>
              <span className="font-label text-xs font-medium text-light-on-surface-variant tabular-nums shrink-0">
                {recordedVideo.durationSec ? `${recordedVideo.durationSec} s · ` : ''}
                {formatSize(recordedVideo.file.size)}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void openCamera(facingMode)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-brand-navy text-brand-white font-label text-xs font-semibold hover:bg-light-primary-container transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-brand-gold" aria-hidden="true" />
                <span>Refilmer</span>
              </button>

              <a
                href={recordedVideo.previewUrl}
                download={recordedVideo.fileName}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-xs font-semibold hover:bg-light-surface-container transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-light-secondary" aria-hidden="true" />
                <span>Télécharger</span>
              </a>

              <button
                type="button"
                onClick={handleClearVideo}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-error/30 bg-light-error/5 text-light-error font-label text-xs font-semibold hover:bg-light-error/10 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Supprimer</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Message d'erreur caméra + bouton de secours vers la caméra native de l'appareil */}
      {cameraError && (
        <div className="rounded border border-brand-gold/50 bg-light-secondary-container/40 px-4 py-3 flex flex-col gap-2.5">
          <p className="font-body text-xs sm:text-sm text-light-on-surface">{cameraError}</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => nativeCameraInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-brand-navy text-brand-white font-label text-xs font-semibold hover:bg-light-primary-container transition-colors cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5 text-brand-gold" aria-hidden="true" />
              <span>Ouvrir la caméra de l&apos;appareil</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-xs font-semibold hover:bg-light-surface-container transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-light-secondary" aria-hidden="true" />
              <span>Importer un fichier</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
