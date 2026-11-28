type Contact = [number, number];

// Contacts are authored against the 420 × 585 room paintings, at the point where
// the bottom of the object touches the furniture. Each line follows root ID order.
function onPainting(points: Contact[]): Contact[] {
    return points.map(([x, y]) => [x / 420, y / 585]);
}

export const catPositions: Record<number, Contact[]> = {
    // Dining platform, CRT cabinet, quilt chest, sewing chair and tea stools.
    1: onPainting([
        [191, 336], [30, 277], [144, 192], [331, 431], [183, 311], [281, 452],
        [228, 325], [304, 357], [94, 405], [371, 373], [197, 445], [213, 275],
        [115, 430], [85, 451], [243, 454], [101, 303], [214, 467], [166, 484],
    ]),

    // Broth and ingredient trays sit on the serving belt, drinks on the cabinets,
    // produce at the prep rack and bowls within reach of the dining stools.
    2: onPainting([
        [121, 376], [216, 411], [326, 477], [394, 436], [350, 207], [271, 405],
        [271, 453], [197, 355], [114, 151], [300, 250], [174, 199], [108, 426],
    ]),

    // Collectors' shelves on the left, writing desk, throne dais, visitor benches.
    3: onPainting([
        [196, 256], [112, 164], [44, 373], [195, 111], [244, 262], [64, 287],
        [24, 313], [153, 169], [93, 438], [282, 453], [208, 446], [325, 437],
    ]),

    // Tank cabinet, window ledge, bed, reading chair, vanity and breakfast nook.
    4: onPainting([
        [40, 180], [257, 153], [149, 271], [212, 204], [159, 290], [299, 180],
        [124, 192], [307, 210], [263, 432], [165, 517], [172, 397], [295, 476],
    ]),

    // Fabric piles, sewing table, pattern desk, lower cubby, stool and pressing bench.
    5: onPainting([
        [65, 250], [148, 386], [103, 405], [360, 331], [32, 180], [184, 210],
        [186, 154], [45, 386], [120, 250], [372, 410], [196, 508], [295, 484],
    ]),

    // Prep counter below the cook, pantry ledges, front sampling counter and bench.
    6: onPainting([
        [95, 244], [145, 383], [279, 352], [85, 358], [279, 205], [158, 461],
        [375, 227], [326, 403], [109, 456], [225, 353], [202, 395], [205, 469],
    ]),

    // Tall display shelves, scroll table, four sides of the writing desk and benches.
    7: onPainting([
        [91, 186], [141, 234], [163, 150], [57, 318], [223, 347], [78, 247],
        [352, 325], [125, 391], [179, 407], [388, 341], [54, 372], [285, 404],
        [109, 493], [303, 496],
    ]),

    // Loft cabinets and window ledge; café service counter, dining tables and plant stand.
    8: onPainting([
        [44, 153], [258, 115], [183, 408], [357, 318], [223, 177], [108, 410],
        [309, 339], [78, 487], [336, 178], [285, 418], [117, 450], [159, 524],
        [223, 524], [121, 475], [151, 542],
    ]),

    // Tea cabinet and porcelain shelf; two tasting tables, counter bins and kettle stool.
    9: onPainting([
        [119, 183], [102, 245], [167, 223], [62, 305], [272, 325], [56, 205],
        [172, 402], [318, 368], [98, 415], [142, 279], [229, 440], [35, 408],
        [348, 284], [309, 438], [363, 459], [251, 493], [60, 495],
    ]),

    // Pavilion, low dais and banquet tables, with keys and jewelry on the inner edge.
    10: onPainting([
        [65, 235], [181, 208], [132, 308], [99, 374], [349, 246], [225, 197],
        [367, 342], [72, 404], [145, 354], [304, 373], [116, 339], [255, 390],
        [187, 383], [348, 409], [369, 373], [208, 365],
    ]),
};
