import { Directive, ElementRef, Input, OnChanges, Renderer2 } from '@angular/core';

@Directive({
  selector: '[appPriceChange]',
  standalone: true
})
export class PriceChangeDirective implements OnChanges {

  @Input() appPriceChange!: number;

  constructor(private el: ElementRef, private renderer: Renderer2) {}

  ngOnChanges(): void {
  if (this.appPriceChange > 0) {
    this.renderer.setStyle(this.el.nativeElement, 'color', '#22c55e');
  } else if (this.appPriceChange < 0) {
    this.renderer.setStyle(this.el.nativeElement, 'color', '#ef4444');
  } else {
    this.renderer.setStyle(this.el.nativeElement, 'color', '#e5e7eb');
  }
 }

}


