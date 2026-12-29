import { useEffect, useRef } from "preact/hooks";

import { animatedIcons, staticIcons } from "./lucide-animated/registry";

const icons = { ...staticIcons, ...animatedIcons };
type IconName = keyof typeof icons;

export function getLucideName(classes?: string): IconName | undefined {
    return classes?.split(/\s+/).find((name): name is IconName => Object.hasOwn(icons, name));
}

export function LucideGlyph({ name }: { name: IconName }) {
    const host = useRef<HTMLSpanElement>(null);
    const animation = useRef<{ startAnimation(): void; stopAnimation(): void }>(null);
    const Animated = Object.hasOwn(animatedIcons, name) ? animatedIcons[name as keyof typeof animatedIcons] : undefined;

    useEffect(() => {
        const element = host.current;
        if (!element || !Animated) return;

        // Hover anywhere on the action, including the label and the button padding.
        const trigger = element.closest("button, a, .dropdown-item, [role=menuitem], .note-new-tab, .note-tab-close") ?? element;
        const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
        const enter = (event: Event) => {
            if ((event as PointerEvent).pointerType === "touch") return;
            if (event.type === "focusin" && !trigger.matches(":focus-visible") && !trigger.querySelector(":focus-visible")) return;
            if (!reducedMotion?.matches) animation.current?.startAnimation();
        };
        const leave = () => animation.current?.stopAnimation();
        trigger.addEventListener("pointerenter", enter);
        trigger.addEventListener("pointerleave", leave);
        trigger.addEventListener("focusin", enter);
        trigger.addEventListener("focusout", leave);
        reducedMotion?.addEventListener("change", leave);
        return () => {
            trigger.removeEventListener("pointerenter", enter);
            trigger.removeEventListener("pointerleave", leave);
            trigger.removeEventListener("focusin", enter);
            trigger.removeEventListener("focusout", leave);
            reducedMotion?.removeEventListener("change", leave);
        };
    }, [ Animated ]);

    const Static = staticIcons[name as keyof typeof staticIcons];
    return (
        <span ref={host} class="tn-lucide-glyph" aria-hidden="true" data-lucide={name}>
            {Animated ? <Animated ref={animation} size={24} /> : <Static size={24} strokeWidth={1.75} />}
        </span>
    );
}
