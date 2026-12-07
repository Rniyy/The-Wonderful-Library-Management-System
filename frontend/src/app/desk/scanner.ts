import { Component, ElementRef, OnDestroy, output, signal, viewChild } from '@angular/core';

declare const BarcodeDetector: any;

@Component({
  selector: 'app-scanner',
  template: `
    <div class="scanner-overlay" [class.is-visible]="open()">
      <div class="scanner-card">
        <p class="scanner-title">Point camera at a barcode</p>
        <div class="scanner-video-wrap"><video #video autoplay playsinline muted></video><div class="scanner-reticle"></div></div>
        <p class="scanner-status">{{ status() }}</p>
        <button type="button" class="stamp-button stamp-button--ghost" (click)="close()">Cancel</button>
      </div>
    </div>`,
})
export class Scanner implements OnDestroy {
  readonly scanned = output<number>();
  readonly open = signal(false);
  readonly status = signal('');
  private video = viewChild.required<ElementRef<HTMLVideoElement>>('video');
  private stream?: MediaStream;
  private frame = 0;
  private session = 0;

  async start(): Promise<void> {
    this.status.set('');
    this.open.set(true);
    const session = ++this.session;
    if (!('BarcodeDetector' in window)) {
      return this.status.set('Barcode scanning isn’t supported in this browser — try Chrome or Edge, or enter the number manually.');
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (session !== this.session) return stream.getTracks().forEach((t) => t.stop());
      this.stream = stream;
      const video = this.video().nativeElement;
      video.srcObject = stream;
      await video.play();
      const formats = await BarcodeDetector.getSupportedFormats().catch(() => ['qr_code', 'code_128', 'ean_13', 'upc_a']);
      const detector = new BarcodeDetector({ formats });
      const loop = async () => {
        if (session !== this.session) return;
        try {
          const [code] = await detector.detect(video);
          const digits = code?.rawValue.replace(/\D/g, '');
          if (digits && session === this.session) {
            this.scanned.emit(Number(digits));
            return this.close();
          }
        } catch { /* a blurry frame is normal */ }
        this.frame = requestAnimationFrame(loop);
      };
      loop();
    } catch (e) {
      this.status.set((e as Error).name === 'NotAllowedError'
        ? 'Camera access was denied — allow camera permissions and try again.'
        : 'Could not access the camera on this device.');
    }
  }

  close(): void {
    this.session++;
    this.open.set(false);
    cancelAnimationFrame(this.frame);
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = undefined;
  }

  ngOnDestroy() { this.close(); }
}
