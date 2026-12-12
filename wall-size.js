function setupWallSizeCalculator(form) {
    const calculator = document.getElementById('calc');
    const widthInput = document.getElementById('cw');
    const heightInput = document.getElementById('ch');
    const placement = document.getElementById('wall-art-placement');
    const margins = document.getElementById('wall-art-margins');
    const sideMargin = document.getElementById('wall-art-side');
    const edgeMargin = document.getElementById('wall-art-edge');
    const sizeOutput = document.getElementById('wall-art-size');
    const sizeError = document.getElementById('wall-art-error');
    const outline = document.getElementById('wall-art-outline');
    const widthLabel = document.getElementById('wall-width');
    const heightLabel = document.getElementById('wall-height');
    const apply = document.getElementById('apply-wall-size');
    const formWidth = form.elements.width;
    const formHeight = form.elements.height;
    const format = new Intl.NumberFormat('ru-RU', {maximumFractionDigits: 3});
    let selectedSize;

    function updateSize() {
        const width = widthInput.valueAsNumber;
        const height = heightInput.valueAsNumber;
        const inset = placement.value === 'inset';
        const side = inset ? sideMargin.valueAsNumber : 0;
        const edge = inset ? edgeMargin.valueAsNumber : 0;
        const artWidth = Number((width - 2 * side).toFixed(3));
        const artHeight = Number((height - 2 * edge).toFixed(3));
        const hasWall = width > 0 && height > 0;
        const valid = hasWall && side >= 0 && edge >= 0 && artWidth >= .1 && artHeight >= .1;
        selectedSize = valid ? {width: artWidth, height: artHeight} : null;
        margins.hidden = !inset;
        sizeError.hidden = !hasWall || valid;
        widthLabel.textContent = (width > 0 ? format.format(width) : '—') + ' см';
        heightLabel.textContent = (height > 0 ? format.format(height) : '—') + ' см';
        sizeOutput.textContent = valid ? format.format(artWidth) + ' × ' + format.format(artHeight) + ' см' : '—';
        apply.disabled = !valid;
        outline.setAttribute('visibility', valid ? 'visible' : 'hidden');
        if (valid) {
            outline.setAttribute('x', 68 + 344 * side / width);
            outline.setAttribute('y', 58 + 202 * edge / height);
            outline.setAttribute('width', 344 * artWidth / width);
            outline.setAttribute('height', 202 * artHeight / height);
        }
    }

    calculator.addEventListener('input', updateSize);
    apply.addEventListener('click', () => {
        if (!selectedSize) return;
        formWidth.value = selectedSize.width;
        formHeight.value = selectedSize.height;
        formWidth.dispatchEvent(new Event('input', {bubbles: true}));
        if (form.dispatchEvent(new CustomEvent('wall:dimensions-applied', {cancelable: true}))) formWidth.focus();
        history.replaceState(null, '', location.pathname + location.search + '#fresco-request');
    });
    document.getElementById('wall-size-link').hidden = false;
    calculator.hidden = false;
    updateSize();
}
