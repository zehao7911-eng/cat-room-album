// Atlas cells read left-to-right, top-to-bottom in a 4 by 4 grid.
export const catAtlasFiles = ['home', 'kitchen', 'palace', 'sea'];
export const catAtlasCell = 256;

export const catItemNames = [
    'Peony Enamel Cup', 'Red Tea Tin', 'Floral Thermos', 'Celadon Teapot',
    'Peony Quilt', 'Patchwork Quilt', 'Lilac Thread', 'Rose Pincushion',
    'Tailor Scissors', 'Sewing Tape', 'Table Radio', 'Bell Clock',
    'Bamboo Dumpling Basket', 'Sesame Buns', 'Tabby Doll', 'Calico Doll',

    'Chili Hot Pot', 'Tofu Hot Pot', 'Shiitake Tray', 'Beef Roll Tray',
    'Dumpling Dish', 'Bun Steamer', 'Baby Bok Choy', 'Garden Carrots',
    'Soy Bottle', 'Vinegar Cruet', 'Chopstick Jar', 'Rice Paddle',
    'Orange Juice', 'Lime Soda', 'Cat Rice Bowl', 'Blue Rice Bowl',

    'Peony Vase', 'Jade Gourd Vase', 'Round Silk Lantern', 'Blossom Lantern',
    'Peony Fan', 'Jade Fan', 'Ribbon Scroll', 'Bamboo Scroll',
    'Brush Pot', 'Cloud Inkstone', 'Bronze Censer', 'Lotus Censer',
    'Jade Ribbon Key', 'Coral Tassel Key', 'Peony Hairpin', 'Blossom Comb',

    'Goldfish Bowl', 'Jellyfish Jar', 'Blue Scallop', 'Pink Starfish',
    'Fan Palm', 'Potted Tulips', 'Striped Life Ring', 'Dolphin Float',
    'Octopus Plush', 'Gull Plush', 'Coconut Cooler', 'Citrus Fizz',
    'Lemon Lamp', 'Lilac Desk Fan', 'Straw Sunhat', 'Sailor Tote',
];

export type CatRoomCatalog = {
    categories: string[];
    icons: number[][];
};

// The position of each category follows the corresponding room's order queues.
// A sprite belongs to a single order in each room, including late-game key orders.
export const catCatalog: Record<number, CatRoomCatalog> = {
    1: {
        categories: ['Dim Sum', 'Tea Set', 'Gadgets', 'Quilts', 'Cat Dolls'],
        icons: [[12, 13], [0, 3, 2], [10, 11], [4, 5], [14, 15]],
    },
    2: {
        categories: ['Hot Pots', 'Trays', 'Greens', 'Sauces', 'Drinks', 'Bowls'],
        icons: [[16, 17], [18, 19, 20], [22, 23], [24, 25], [28, 29], [30, 31]],
    },
    3: {
        categories: ['Keys', 'Porcelain', 'Scrolls', 'Brushwork', 'Censers', 'Fans'],
        icons: [[44, 45], [32, 33, 3], [38, 39], [40, 41], [42, 43], [36, 37]],
    },
    4: {
        categories: ['Tanks', 'Tide Finds', 'Plants', 'Floats', 'Plushies', 'Beach Kit'],
        icons: [[48, 49], [50, 51], [52, 53], [54, 55], [56, 57, 15], [62, 63, 58]],
    },
    5: {
        categories: ['Fabric', 'Notions', 'Tools', 'Tea Set', 'Cat Dolls', 'Desk Set'],
        icons: [[4, 5], [6, 7], [8, 9], [0, 3, 2], [14, 15, 56], [10, 11, 60, 61]],
    },
    6: {
        categories: ['Keys', 'Dishes', 'Veggies', 'Sauces', 'Utensils', 'Cookware'],
        icons: [[44, 45], [19, 13, 20, 21], [22, 23, 18], [24, 25], [26, 27], [30, 31, 16, 17]],
    },
    7: {
        categories: ['Lanterns', 'Keys', 'Porcelain', 'Brushwork', 'Censers', 'Finery'],
        icons: [[34, 35], [44, 45], [32, 33, 3, 0], [38, 39, 40, 41], [42, 43], [46, 47, 36, 37]],
    },
    8: {
        categories: ['Coolers', 'Tanks', 'Bowls', 'Plants', 'Dim Sum', 'Plushies'],
        icons: [[58, 59, 28, 29], [48, 49], [30, 31], [52, 53], [12, 13, 20, 21], [56, 57, 14, 15]],
    },
    9: {
        categories: ['Tea Set', 'Dim Sum', 'Pantry', 'Cookware', 'Utensils', 'Drinks', 'Keys'],
        icons: [[0, 3, 2], [20, 21, 13], [1, 24, 25], [30, 31, 16, 17], [26, 27], [28, 59, 29], [44, 45]],
    },
    10: {
        categories: ['Decor', 'Gifts', 'Porcelain', 'Fans', 'Banquet', 'Censers', 'Keys'],
        icons: [[34, 35, 53, 52], [46, 47, 14, 15], [32, 33, 0, 3, 31], [36, 37], [12, 13, 19, 20, 21], [42, 43], [44, 45]],
    },
};
