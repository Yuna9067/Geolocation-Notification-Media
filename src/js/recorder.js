export class Recorder {
  constructor() {
    this.stream = null;
    this.mediaRecorder = null;
    this.chunks = [];
  }

  static isSupported() {
    return !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
  }

  async start(kind) {
    this.stream = await navigator.mediaDevices.getUserMedia(
      kind === 'video' ? { audio: true, video: true } : { audio: true },
    );
    try {
      this.chunks = [];
      this.mediaRecorder = new MediaRecorder(this.stream);
      this.mediaRecorder.ondataavailable = (e) => {
        if (e.data.size) this.chunks.push(e.data);
      };
      this.mediaRecorder.start();
    } catch (e) {
      this.release();
      throw e;
    }
    return this.stream;
  }

  isRecording() {
  return !!this.mediaRecorder && this.mediaRecorder.state === 'recording';
}

  stop() {
    return new Promise((resolve) => {
      const mr = this.mediaRecorder;
      if (!mr || mr.state === 'inactive') {
        resolve(null);
        return;
      }
      mr.onstop = () => {
        const blob = new Blob(this.chunks, { type: mr.mimeType });
        this.release();
        resolve(URL.createObjectURL(blob));
      };
      mr.stop();
    });
  }

  cancel() {
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.onstop = null;
      this.mediaRecorder.stop();
    }
    this.release();
  }

  release() {
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
    this.mediaRecorder = null;
  }
}