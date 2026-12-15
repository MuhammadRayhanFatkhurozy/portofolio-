export type ProjectStatus = 'running' | 'ongoing';

export interface ProjectItem {
  id: string;
  index: string;
  status?: ProjectStatus;
  category?: string;
  title: string;
  description: string;
  modalDescription?: string;
  screenshot: string;
  screenshotAlt: string;
  screenshotPosition?: string;
  screenshotFit?: 'cover' | 'contain';
  screenshotBgClass?: string;
  stack: string[];
  /** Isi dengan URL live demo lengkap (mis. "https://demo-kamu.vercel.app"). Kosongkan jika belum ada. */
  demoUrl: string;
  /** Isi dengan URL repository GitHub lengkap (mis. "https://github.com/username/repo"). Kosongkan jika belum ada. */
  githubUrl: string;
}

export interface CapabilityCategory {
  id: string;
  index: string;
  icon: 'product' | 'tools' | 'personal';
  title: string;
  items: string[];
}

export interface PortfolioData {
  profile: {
    brandName: string;
    name: string;
    heroDescription: string;
    ctaLabel: string;
    /** Taruh foto kamu di folder /public/foto.jpg agar otomatis dibaca di sini */
    portraitSrc: string;
    portraitAlt: string;
  };
  work: {
    heading: string;
    subheading: string;
    projects: ProjectItem[];
  };
  about: {
    heading: string;
    paragraphs: string[];
  };
  skills: {
    heading: string;
    subheading: string;
    categories: CapabilityCategory[];
  };
  contact: {
    heading: string;
    subheading: string;
    email: {
      label: string;
      /** Isi dengan alamat email asli kamu, mis. "nama@email.com" */
      address: string;
    };
    github: {
      label: string;
      handle: string;
      /** Isi dengan URL profil GitHub kamu, mis. "https://github.com/username" */
      url: string;
    };
    instagram: {
      label: string;
      handle: string;
      /** Isi dengan URL profil Instagram kamu, mis. "https://instagram.com/username" */
      url: string;
    };
  };
}

/**
 * FILE DATA TERPUSAT PORTOFOLIO
 * Edit data di file ini untuk memperbarui seluruh isi website:
 * profil Hero, 3 project, cerita About, daftar Skill, Kemampuan Bahasa, dan Kontak.
 */
export const PORTFOLIO_DATA: PortfolioData = {
  profile: {
    brandName: 'Muhammad Rayhan Fatkhurozy',
    name: 'Muhammad Rayhan Fatkhurozy',
    heroDescription: 'Aspiring developer',
    ctaLabel: 'Lihat project',
    portraitSrc: '/assets/aistudio/1797271412389_f0b7ed6e.png',
    portraitAlt: 'Potret partikel Muhammad Rayhan Fatkhurozy',
  },
  work: {
    heading: 'Work',
    subheading:
      'Tiga karya pilihan yang menampilkan pendekatan desain, arsitektur kode, dan hasil akhirnya.',
    projects: [
      {
        id: 'project-1',
        index: '01',
        status: 'running',
        category: 'Personal Project · EdTech · Web Application',
        title: 'Kanji Michi',
        description:
          'Platform pembelajaran bahasa Jepang bertahap untuk pemula, mulai dari pengenalan Kana hingga Kanji tingkat JLPT N3 dengan materi interaktif, kuis, pelacakan progres, dan pengenalan karakter Kanji.',
        modalDescription:
          'Kanji Michi adalah platform pembelajaran bahasa Jepang yang dirancang untuk membantu pemula mempelajari bahasa Jepang secara bertahap, mulai dari pengenalan Kana hingga Kanji tingkat JLPT N3. Platform ini menyediakan materi pembelajaran interaktif, sistem pelacakan progres, kuis, pengenalan karakter Kanji, serta fitur pendukung pembelajaran untuk menciptakan pengalaman belajar yang lebih terstruktur dan efektif.',
        screenshot: '/assets/aistudio/1000743161.jpg_e1dcef35_2K_e0b0d4b7.jpg',
        screenshotAlt:
          'Identitas visual Kanji Michi — Platform Pembelajaran Bahasa Jepang',
        screenshotPosition: 'object-center',
        screenshotFit: 'contain',
        screenshotBgClass: 'bg-black',
        stack: ['React', 'Vite', 'JavaScript', 'Tailwind CSS', 'Vercel'],
        demoUrl: 'https://kanji-michi-93fc.vercel.app/',
        githubUrl: 'https://github.com/MuhammadRayhanFatkhurozy/kanji-michi',
      },
      {
        id: 'project-2',
        index: '02',
        status: 'ongoing',
        category: 'Personal Project · AI Agent · Web Analysis',
        title: 'Slynt',
        description:
          'Platform AI berbasis agent yang menganalisis website melalui URL untuk mendeteksi bug, mengevaluasi UI/UX, serta memberikan rekomendasi perbaikan secara otomatis.',
        screenshot: '/assets/aistudio/file_0000000091bc8207a9f45340a7c05938_45c29415.png',
        screenshotAlt: 'Logo dan identitas visual Slynt',
        screenshotPosition: 'object-center',
        stack: ['React', 'Vite', 'JavaScript', 'Tailwind CSS', 'Vercel'],
        demoUrl: '',
        githubUrl: '',
      },
      {
        id: 'project-3',
        index: '03',
        status: 'ongoing',
        category: 'Personal Project · EdTech · Cyber Security',
        title: 'Cyber Nex',
        description:
          'Platform pembelajaran Cyber Security yang berfokus pada edukasi keamanan digital, pemahaman ancaman siber, dan pengembangan keterampilan dasar cybersecurity melalui pembelajaran interaktif.',
        screenshot: '/assets/aistudio/file_00000000b0e88211a0769446e74264e4_881d3b74.png',
        screenshotAlt: 'Logo dan identitas visual Cyber Nex',
        screenshotPosition: 'object-center',
        stack: ['React', 'Vite', 'JavaScript', 'Tailwind CSS', 'Vercel'],
        demoUrl: '',
        githubUrl: '',
      },
    ],
  },
  about: {
    heading: 'About',
    paragraphs: [
      'Saya memiliki ketertarikan pada teknologi, khususnya pengembangan web dan desain antarmuka. Saya senang mengeksplorasi ide, mencari solusi atas suatu permasalahan, dan mencoba mewujudkannya menjadi sesuatu yang bisa digunakan.',
      'Saat ini saya banyak belajar secara mandiri melalui eksperimen dan proyek pribadi. Salah satunya adalah Kanji Michi, sebuah platform belajar bahasa Jepang yang saya kembangkan sebagai sarana untuk menerapkan sekaligus mengasah kemampuan saya dalam pengembangan produk digital.',
      'Bagi saya, proses belajar tidak berhenti pada memahami teori, tetapi juga bagaimana menerapkannya dan terus memperbaiki hasilnya.',
    ],
  },
  skills: {
    heading: 'Skills & Capabilities',
    subheading:
      'Kemampuan inti yang mendukung eksplorasi produk, penggunaan perangkat digital, dan proses pemecahan masalah secara terstruktur.',
    categories: [
      {
        id: 'product-creative',
        index: '01',
        icon: 'product',
        title: 'Product & Creative',
        items: [
          'Ideation & Concept Development',
          'UI/UX Exploration',
          'Product Planning',
          'Problem Identification',
        ],
      },
      {
        id: 'digital-tools',
        index: '02',
        icon: 'tools',
        title: 'Digital Tools',
        items: [
          'AI-Assisted Development',
          'GitHub',
          'Vercel',
          'Google AI Studio',
          'Antigravity',
        ],
      },
      {
        id: 'personal-skills',
        index: '03',
        icon: 'personal',
        title: 'Personal Skills',
        items: [
          'Independent Learning',
          'Analytical Thinking',
          'Creative Problem Solving',
          'English Communication (B1)',
        ],
      },
    ],
  },
  contact: {
    heading: 'Contact',
    subheading:
      'Terbuka untuk diskusi proyek, kolaborasi, maupun peluang baru. Hubungi saya lewat saluran berikut.',
    email: {
      label: 'Email',
      address: 'rayhannnf127@gmail.com',
    },
    github: {
      label: 'GitHub',
      handle: '@MuhammadRayhanFatkhurozy',
      url: 'https://github.com/MuhammadRayhanFatkhurozy',
    },
    instagram: {
      label: 'Instagram',
      handle: '@mhdrayhannf',
      url: 'https://www.instagram.com/mhdrayhannf?hvrq=NmtpZnY1bGQyeTk=',
    },
  },
};
