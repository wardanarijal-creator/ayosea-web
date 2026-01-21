import { Destination, Activity } from './types';

// Raw data store
const DATA = {
  en: {
    destinations: [
      {
        id: '1',
        name: 'Tiga Warna Beach',
        type: 'Beach',
        description: 'A protected conservation area famous for its three-colored water and pristine coral reefs.',
        image: 'https://picsum.photos/800/600?random=1',
        rating: 4.8,
        location: 'Sendang Biru, South Malang',
        mapUrl: 'https://goo.gl/maps/example1'
      },
      {
        id: '2',
        name: 'Clungup Mangrove Conservation',
        type: 'Mangrove',
        description: 'Explore the dense mangrove forests protecting the coastline. Plant your own tree!',
        image: 'https://picsum.photos/800/600?random=2',
        rating: 4.9,
        location: 'Sitiarjo, South Malang',
        mapUrl: 'https://goo.gl/maps/example2'
      },
      {
        id: '3',
        name: 'Goa Cina Beach',
        type: 'Beach',
        description: 'Stunning rocky formations and powerful waves. Perfect for sunset views and camping.',
        image: 'https://picsum.photos/800/600?random=3',
        rating: 4.7,
        location: 'Sumbermanjing Wetan',
        mapUrl: 'https://goo.gl/maps/example3'
      },
      {
        id: '4',
        name: 'Banyu Anjlok Waterfall',
        type: 'River',
        description: 'A rare waterfall that flows directly into the beach. Accessible by boat or trekking.',
        image: 'https://picsum.photos/800/600?random=4',
        rating: 4.8,
        location: 'Dampit, South Malang',
        mapUrl: 'https://goo.gl/maps/example4'
      }
    ] as Destination[],
    activities: [
      {
        id: 'a1',
        title: 'Mangrove Planting',
        type: 'Volunteering',
        duration: '2 Hours',
        price: 50000,
        image: 'https://picsum.photos/800/600?random=5'
      },
      {
        id: 'a2',
        title: 'Snorkeling at Teluk Asmara',
        type: 'Adventure',
        duration: '4 Hours',
        price: 150000,
        image: 'https://picsum.photos/800/600?random=6'
      },
      {
        id: 'a3',
        title: 'River Tubing Adventure',
        type: 'Adventure',
        duration: '3 Hours',
        price: 100000,
        image: 'https://picsum.photos/800/600?random=7'
      }
    ] as Activity[]
  },
  id: {
    destinations: [
      {
        id: '1',
        name: 'Pantai Tiga Warna',
        type: 'Beach',
        description: 'Kawasan konservasi yang terkenal dengan air tiga warna dan terumbu karang yang masih alami.',
        image: 'https://picsum.photos/800/600?random=1',
        rating: 4.8,
        location: 'Sendang Biru, Malang Selatan',
        mapUrl: 'https://goo.gl/maps/example1'
      },
      {
        id: '2',
        name: 'Konservasi Mangrove Clungup',
        type: 'Mangrove',
        description: 'Jelajahi hutan mangrove lebat yang melindungi garis pantai. Tanam pohonmu sendiri!',
        image: 'https://picsum.photos/800/600?random=2',
        rating: 4.9,
        location: 'Sitiarjo, Malang Selatan',
        mapUrl: 'https://goo.gl/maps/example2'
      },
      {
        id: '3',
        name: 'Pantai Goa Cina',
        type: 'Beach',
        description: 'Formasi batuan yang memukau dan ombak yang kuat. Sempurna untuk melihat matahari terbenam dan berkemah.',
        image: 'https://picsum.photos/800/600?random=3',
        rating: 4.7,
        location: 'Sumbermanjing Wetan',
        mapUrl: 'https://goo.gl/maps/example3'
      },
      {
        id: '4',
        name: 'Air Terjun Banyu Anjlok',
        type: 'River',
        description: 'Air terjun langka yang mengalir langsung ke pantai. Dapat diakses dengan perahu atau trekking.',
        image: 'https://picsum.photos/800/600?random=4',
        rating: 4.8,
        location: 'Dampit, Malang Selatan',
        mapUrl: 'https://goo.gl/maps/example4'
      }
    ] as Destination[],
    activities: [
      {
        id: 'a1',
        title: 'Penanaman Mangrove',
        type: 'Volunteering',
        duration: '2 Jam',
        price: 50000,
        image: 'https://picsum.photos/800/600?random=5'
      },
      {
        id: 'a2',
        title: 'Snorkeling di Teluk Asmara',
        type: 'Adventure',
        duration: '4 Jam',
        price: 150000,
        image: 'https://picsum.photos/800/600?random=6'
      },
      {
        id: 'a3',
        title: 'Petualangan River Tubing',
        type: 'Adventure',
        duration: '3 Jam',
        price: 100000,
        image: 'https://picsum.photos/800/600?random=7'
      }
    ] as Activity[]
  }
};

export const getDestinations = (lang: 'en' | 'id') => DATA[lang].destinations;
export const getActivities = (lang: 'en' | 'id') => DATA[lang].activities;
