type Contact = [number, number];

// Contacts are authored against the 420 × 585 room paintings, at the point where
// the bottom of the object touches the furniture. Rules refer to these slot indices.
// Used slots are checked against the cleared furniture plates, including shelf depth.
function onPainting(points: Contact[]): Contact[] {
    return points.map(([x, y]) => [x / 420, y / 585]);
}

export const catPositions: Record<number, Contact[]> = {
    // Dining platform, CRT cabinet, quilt chest, sewing chair and tea stools.
    1: onPainting([
        [140, 211], [43, 274], [185, 189], [337, 426], [283, 450], [281, 452],
        [158, 409], [304, 357], [94, 405], [276, 321], [126, 408], [213, 275],
        [149, 383], [85, 451], [243, 454], [101, 303], [245, 327], [294, 344],
    ]),

    // Broth and ingredient trays sit on the serving belt, drinks on the cabinets,
    // produce at the prep rack and bowls within reach of the dining stools.
    2: onPainting([
        [201, 397], [250, 426], [314, 461], [355, 440], [357, 146], [217, 342],
        [65, 498], [153, 369], [111, 516], [310, 394], [160, 531], [392, 164],
    ]),

    // Collectors' shelves on the left, writing desk, throne dais, visitor benches.
    3: onPainting([
        [216, 249], [115, 165], [172, 196], [206, 111], [242, 239], [47, 321],
        [50, 370], [163, 165], [93, 438], [282, 450], [205, 439], [200, 264],
    ]),

    // Tank cabinet, window ledge, bed, reading chair, vanity and breakfast nook.
    4: onPainting([
        [48, 174], [208, 99], [124, 187], [278, 157], [140, 271], [278, 330],
        [183, 163], [160, 515], [263, 432], [220, 213], [249, 143], [224, 429],
    ]),

    // Fabric piles, sewing table, pattern desk, lower cubby, stool and pressing bench.
    5: onPainting([
        [65, 250], [148, 386], [122, 167], [284, 309], [69, 232], [184, 210],
        [362, 330], [126, 218], [120, 250], [86, 396], [178, 200], [168, 378],
    ]),

    // Prep counter below the cook, pantry ledges, front sampling counter and bench.
    6: onPainting([
        [327, 167], [160, 357], [310, 207], [280, 385], [272, 152], [50, 252],
        [354, 374], [318, 470], [104, 366], [113, 216], [231, 343], [174, 195],
    ]),

    // Tall display shelves, scroll table, four sides of the writing desk and benches.
    7: onPainting([
        [115, 166], [174, 215], [175, 117], [344, 315], [236, 246], [85, 263],
        [388, 346], [131, 379], [29, 340], [254, 342], [78, 315], [211, 359],
        [176, 256], [171, 397],
    ]),

    // Loft cabinets and window ledge; café service counter, dining tables and plant stand.
    8: onPainting([
        [59, 141], [286, 121], [183, 397], [352, 299], [133, 151], [84, 419],
        [325, 325], [147, 237], [336, 178], [286, 418], [42, 518], [80, 489],
        [248, 507], [117, 479], [207, 171],
    ]),

    // Tea cabinet and porcelain shelf; two tasting tables, counter bins and kettle stool.
    9: onPainting([
        [281, 439], [318, 276], [115, 185], [184, 264], [386, 294], [85, 241],
        [126, 395], [312, 315], [185, 210], [109, 286], [330, 425], [29, 394],
        [174, 381], [269, 323], [82, 414], [251, 493], [141, 475],
    ]),

    // Pavilion, low dais and banquet tables, with keys and jewelry on the inner edge.
    10: onPainting([
        [53, 248], [220, 329], [370, 328], [376, 419], [365, 218], [227, 205],
        [120, 310], [309, 421], [345, 373], [355, 350], [107, 343], [252, 340],
        [177, 377], [61, 396], [275, 224], [218, 363],
    ]),
};
