import { ComponentType } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";

import { IconName, iconLoaders } from "./lucide-animated/registry";

export function getLucideName(classes?: string): IconName | undefined {
    return classes?.split(/\s+/).find((name): name is IconName => Object.hasOwn(iconLoaders, name));
}

export function LucideGlyph({ name }: { name: IconName }) {
    const host = useRef<HTMLSpanElement>(null);
    const animation = useRef<{ startAnimation(): void; stopAnimation(): void }>(null);
    const [ Icon, setIcon ] = useState<ComponentType<any> | null>(null);
    const loadIcon = () => {
        if (Icon) return;
        void iconLoaders[name]().then((icon) => setIcon(() => icon));
    };

    useEffect(() => {
        const element = host.current;
        if (!element) return;

        // Hover anywhere on the action, including the label and the button padding.
        const trigger = element.closest("button, a, .dropdown-item, [role=menuitem], .note-new-tab, .note-tab-close") ?? element;
        const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
        const enter = (event: Event) => {
            if ((event as PointerEvent).pointerType === "touch") return;
            if (event.type === "focusin" && !trigger.matches(":focus-visible") && !trigger.querySelector(":focus-visible")) return;
            loadIcon();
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
    }, [ name, Icon ]);

    return (
        <span ref={host} class="tn-lucide-glyph" aria-hidden="true" data-lucide={name} data-loaded={Boolean(Icon)}>
            {Icon && <Icon ref={animation} size={20} strokeWidth={1.75} />}
        </span>
    );
}
