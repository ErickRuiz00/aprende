import { type KeyboardEvent, type PointerEvent, useState } from 'react';
import { Icono } from '../componentes';

const BORDE = 70; // píxeles desde los que la página se desplaza sola

/**
 * Reordena una lista con el dedo, el ratón o las flechas del teclado. Los índices empiezan en 0.
 * El elemento `data-lista` debe contener solo los elementos que se ordenan.
 */
export function useOrden(total: number, mover: (de: number, a: number) => void) {
  const [arrastre, setArrastre] = useState<{ de: number; a: number }>();

  function destino(asa: HTMLElement, y: number) {
    const elementos = [...asa.closest('[data-lista]')!.children];
    const debajo = elementos.findIndex((e) => y < e.getBoundingClientRect().bottom);
    return debajo < 0 ? elementos.length - 1 : debajo;
  }

  const asa = (de: number) => ({
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      setArrastre({ de, a: de });
    },
    onPointerMove: (e: PointerEvent<HTMLButtonElement>) => {
      if (!arrastre) return;
      if (e.clientY < BORDE) window.scrollBy(0, -15);
      if (e.clientY > window.innerHeight - BORDE) window.scrollBy(0, 15);
      setArrastre({ de, a: destino(e.currentTarget, e.clientY) });
    },
    onPointerUp: () => {
      if (arrastre && arrastre.a !== de) mover(de, arrastre.a);
      setArrastre(undefined);
    },
    onPointerCancel: () => setArrastre(undefined),
    onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => {
      const a = de + ({ ArrowUp: -1, ArrowDown: 1 }[e.key] ?? 0);
      if (a === de) return;
      e.preventDefault();
      if (a >= 0 && a < total) mover(de, a);
    },
  });

  /** Clase que marca el elemento que se arrastra y el lugar donde quedará. */
  function clase(i: number) {
    if (!arrastre || arrastre.de === arrastre.a) return arrastre?.de === i ? 'arrastrado' : '';
    if (arrastre.de === i) return 'arrastrado';
    if (arrastre.a !== i) return '';
    return arrastre.a < arrastre.de ? 'antes' : 'despues';
  }
  return { asa, clase };
}

type PropsDeAsa = ReturnType<ReturnType<typeof useOrden>['asa']> & { id?: string; nombre: string };

export function Asa({ nombre, ...eventos }: PropsDeAsa) {
  return (
    <button type="button" className="asa" aria-label={`Mover ${nombre}. Usa las flechas arriba y abajo.`} {...eventos}>
      <Icono nombre="asa" />
    </button>
  );
}
