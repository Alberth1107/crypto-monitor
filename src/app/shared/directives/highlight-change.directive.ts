import {
  Directive,
  Input,
  ElementRef,
  Renderer2,
  OnChanges,
  SimpleChanges
} from '@angular/core';

/**
 *  Directiva personalizada que detecta cambios en un valor numérico
 * y aplica una animación visual:
 *  - Verde si el valor sube
 *  - Rojo si el valor baja
 *
 * Esta directiva cumple con el requerimiento del ejercicio:
 * "Directiva estructural personalizada para animación flash verde/rojo".
 */
@Directive({
  selector: '[appHighlightChange]', // Se usa como atributo HTML
  standalone: true                  // Permite importarla sin módulos
})
export class HighlightChangeDirective implements OnChanges {

  /**
   *  Valor actual que queremos monitorear.
   * Cada vez que cambie, la directiva evaluará si subió o bajó.
   */
  @Input('appHighlightChange') currentValue!: number;

  /**
   *  Guardamos el valor anterior para comparar.
   */
  private previousValue: number | null = null;

  constructor(
    private el: ElementRef,     // Referencia al elemento HTML
    private renderer: Renderer2 // Para agregar/quitar clases de forma segura
  ) {}

  /**
   *  Detecta cambios en el valor recibido.
   */
  ngOnChanges(changes: SimpleChanges): void {
    if (!changes['currentValue']) return;

    const newValue = changes['currentValue'].currentValue;

    // Si es la primera vez, no animamos nada
    if (this.previousValue === null) {
      this.previousValue = newValue;
      return;
    }

    // Detectar si subió o bajó
    if (newValue > this.previousValue) {
      this.flash('green');
    } else if (newValue < this.previousValue) {
      this.flash('red');
    }

    // Actualizamos el valor anterior
    this.previousValue = newValue;
  }

  /**
   *  Aplica una animación flash temporal al elemento.
   */
  private flash(color: 'green' | 'red'): void {
    const className = color === 'green' ? 'flash-green' : 'flash-red';

    // Agregar clase
    this.renderer.addClass(this.el.nativeElement, className);

    // Quitar clase después de 500ms
    setTimeout(() => {
      this.renderer.removeClass(this.el.nativeElement, className);
    }, 500);
  }
}
