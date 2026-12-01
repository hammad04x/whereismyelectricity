const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DIRECT_URL || process.env.DATABASE_URL,
    },
  },
});

async function main() {
  console.log('--- Starting PowerGrid Idempotent Banaskantha Database Seed ---');

  // Password hashes
  const superAdminPasswordHash = await bcrypt.hash('Admin@12345', 10);
  const deptAdminPasswordHash = await bcrypt.hash('Dept@12345', 10);
  const employeePasswordHash = await bcrypt.hash('Emp@12345', 10);

  // 1. Departments (Official Gujarat Utility Divisions)
  const deptPalanpur = await prisma.department.upsert({
    where: { code: 'UGVCL-PAL' },
    update: {},
    create: {
      name: 'UGVCL Palanpur Circle (Circle Office)',
      code: 'UGVCL-PAL',
      description: 'Uttar Gujarat Vij Company Ltd - Palanpur Urban and Sub-divisional Network',
      contactEmail: 'se.palanpur@ugvcl.gov.in',
      contactPhone: '+91 2742 252101',
      isActive: true,
      createdBy: null,
      updatedBy: null,
    },
  });

  const deptDeesa = await prisma.department.upsert({
    where: { code: 'UGVCL-DEE' },
    update: {},
    create: {
      name: 'UGVCL Deesa Rural & Agricultural Division',
      code: 'UGVCL-DEE',
      description: 'Management of rural grid feeders, cold storage belts, and agro-power distribution',
      contactEmail: 'ee.deesa@ugvcl.gov.in',
      contactPhone: '+91 2744 220302',
      isActive: true,
      createdBy: null,
      updatedBy: null,
    },
  });

  const deptGetco = await prisma.department.upsert({
    where: { code: 'GETCO-BK' },
    update: {},
    create: {
      name: 'GETCO Banaskantha Transmission Division',
      code: 'GETCO-BK',
      description: 'Gujarat Energy Transmission Corporation - 400kV/220kV/66kV Sub-stations',
      contactEmail: 'de.banaskantha@getcogujarat.com',
      contactPhone: '+91 2742 265432',
      isActive: true,
      createdBy: null,
      updatedBy: null,
    },
  });

  // 2. Users (Super Admin, Department Admins, Field Engineers)
  const superAdmin = await prisma.user.upsert({
    where: { email: 'admin@powergrid.gov.in' },
    update: {
      fullName: 'Super Administrator (Banaskantha HQ)',
      departmentId: deptPalanpur.id,
    },
    create: {
      employeeCode: 'PG-ADMIN-001',
      fullName: 'Super Administrator (Banaskantha HQ)',
      email: 'admin@powergrid.gov.in',
      phone: '+91 98765 00001',
      passwordHash: superAdminPasswordHash,
      role: 'SUPER_ADMIN',
      departmentId: deptPalanpur.id,
      isActive: true,
      isEmailVerified: true,
      createdBy: null,
      updatedBy: null,
    },
  });

  const deptAdmin1 = await prisma.user.upsert({
    where: { email: 'dept.palanpur@powergrid.gov.in' },
    update: {},
    create: {
      employeeCode: 'PG-DEPT-PAL01',
      fullName: 'Rajesh K. Trivedi (Superintending Engineer)',
      email: 'dept.palanpur@powergrid.gov.in',
      phone: '+91 98765 00101',
      passwordHash: deptAdminPasswordHash,
      role: 'DEPARTMENT_ADMIN',
      departmentId: deptPalanpur.id,
      isActive: true,
      isEmailVerified: true,
      createdBy: superAdmin.id,
      updatedBy: superAdmin.id,
    },
  });

  const deptAdmin2 = await prisma.user.upsert({
    where: { email: 'dept.deesa@powergrid.gov.in' },
    update: {},
    create: {
      employeeCode: 'PG-DEPT-DEE02',
      fullName: 'Harshil D. Dave (Executive Engineer, Deesa)',
      email: 'dept.deesa@powergrid.gov.in',
      phone: '+91 98765 00102',
      passwordHash: deptAdminPasswordHash,
      role: 'DEPARTMENT_ADMIN',
      departmentId: deptDeesa.id,
      isActive: true,
      isEmailVerified: true,
      createdBy: superAdmin.id,
      updatedBy: superAdmin.id,
    },
  });

  const empPalanpur = await prisma.user.upsert({
    where: { email: 'emp.palanpur@powergrid.gov.in' },
    update: {},
    create: {
      employeeCode: 'PG-EMP-PAL201',
      fullName: 'Bhavin G. Chaudhari (Junior Engineer)',
      email: 'emp.palanpur@powergrid.gov.in',
      phone: '+91 98765 00201',
      passwordHash: employeePasswordHash,
      role: 'EMPLOYEE',
      departmentId: deptPalanpur.id,
      isActive: true,
      isEmailVerified: true,
      createdBy: deptAdmin1.id,
      updatedBy: deptAdmin1.id,
    },
  });

  const empDeesa = await prisma.user.upsert({
    where: { email: 'emp.deesa@powergrid.gov.in' },
    update: {},
    create: {
      employeeCode: 'PG-EMP-DEE202',
      fullName: 'Pooja R. Prajapati (Field Line Assistant)',
      email: 'emp.deesa@powergrid.gov.in',
      phone: '+91 98765 00202',
      passwordHash: employeePasswordHash,
      role: 'EMPLOYEE',
      departmentId: deptDeesa.id,
      isActive: true,
      isEmailVerified: true,
      createdBy: deptAdmin2.id,
      updatedBy: deptAdmin2.id,
    },
  });

  const empAmbaji = await prisma.user.upsert({
    where: { email: 'emp.ambaji@powergrid.gov.in' },
    update: {},
    create: {
      employeeCode: 'PG-EMP-AMB203',
      fullName: 'Kishan M. Solanki (Substation Operator)',
      email: 'emp.ambaji@powergrid.gov.in',
      phone: '+91 98765 00203',
      passwordHash: employeePasswordHash,
      role: 'EMPLOYEE',
      departmentId: deptGetco.id,
      isActive: true,
      isEmailVerified: true,
      createdBy: deptAdmin1.id,
      updatedBy: deptAdmin1.id,
    },
  });

  // 3. Geographical Hierarchy: State -> District (Banaskantha)
  const stateGJ = await prisma.state.upsert({
    where: { code: 'GJ' },
    update: {},
    create: {
      name: 'Gujarat',
      code: 'GJ',
      createdBy: superAdmin.id,
    },
  });

  let distBanaskantha = await prisma.district.findFirst({ where: { code: 'DIST-BAN' } });
  if (!distBanaskantha) {
    distBanaskantha = await prisma.district.create({
      data: {
        stateId: stateGJ.id,
        name: 'Banaskantha',
        code: 'DIST-BAN',
        createdBy: superAdmin.id,
      },
    });
  }

  // 4. Cities and Villages across the 10 Official Talukas of Banaskantha
  // Strictly: Palanpur, Vadgam, Danta, Hadad, Amirgadh, Deesa, Kankrej, Ogad, Dhanera, Dantiwada
  // (Excluding Vav-Tharad territory)
  const locationsData = [
    // --- 1. Palanpur Taluka ---
    { name: 'Palanpur', code: 'LOC-PAL-01', taluka: 'Palanpur', type: 'CITY', lat: 24.1722, lng: 72.4346, postal: '385001' },
    { name: 'Gadh', code: 'LOC-PAL-02', taluka: 'Palanpur', type: 'VILLAGE', lat: 24.1503, lng: 72.3382, postal: '385515' },
    { name: 'Malan', code: 'LOC-PAL-03', taluka: 'Palanpur', type: 'VILLAGE', lat: 24.1833, lng: 72.4000, postal: '385001' },
    { name: 'Kanodar', code: 'LOC-PAL-04', taluka: 'Palanpur', type: 'VILLAGE', lat: 24.1082, lng: 72.4069, postal: '385520' },
    { name: 'Chadotar', code: 'LOC-PAL-05', taluka: 'Palanpur', type: 'VILLAGE', lat: 24.1350, lng: 72.4200, postal: '385001' },
    { name: 'Sadarpur', code: 'LOC-PAL-06', taluka: 'Palanpur', type: 'VILLAGE', lat: 24.1850, lng: 72.4500, postal: '385001' },
    { name: 'Jagana', code: 'LOC-PAL-07', taluka: 'Palanpur', type: 'VILLAGE', lat: 24.1300, lng: 72.4500, postal: '385001' },
    { name: 'Kushkal', code: 'LOC-PAL-08', taluka: 'Palanpur', type: 'VILLAGE', lat: 24.1950, lng: 72.4600, postal: '385001' },
    { name: 'Samadhi', code: 'LOC-PAL-09', taluka: 'Palanpur', type: 'VILLAGE', lat: 24.1600, lng: 72.4800, postal: '385001' },

    // --- 2. Deesa Taluka ---
    { name: 'Deesa', code: 'LOC-DEE-01', taluka: 'Deesa', type: 'CITY', lat: 24.2584, lng: 72.1804, postal: '385535' },
    { name: 'Bhildi', code: 'LOC-DEE-02', taluka: 'Deesa', type: 'VILLAGE', lat: 24.1852, lng: 71.8722, postal: '385530' },
    { name: 'Rajpur', code: 'LOC-DEE-03', taluka: 'Deesa', type: 'VILLAGE', lat: 24.2700, lng: 72.1900, postal: '385535' },
    { name: 'Lorwada', code: 'LOC-DEE-04', taluka: 'Deesa', type: 'VILLAGE', lat: 24.2400, lng: 72.1300, postal: '385535' },
    { name: 'Mahadeviya', code: 'LOC-DEE-05', taluka: 'Deesa', type: 'VILLAGE', lat: 24.2200, lng: 72.2100, postal: '385535' },
    { name: 'Robas Moti', code: 'LOC-DEE-06', taluka: 'Deesa', type: 'VILLAGE', lat: 24.2800, lng: 72.1200, postal: '385535' },
    { name: 'Bodal', code: 'LOC-DEE-07', taluka: 'Deesa', type: 'VILLAGE', lat: 24.3100, lng: 72.2200, postal: '385535' },

    // --- 3. Dhanera Taluka ---
    { name: 'Dhanera', code: 'LOC-DHN-01', taluka: 'Dhanera', type: 'CITY', lat: 24.5126, lng: 72.0224, postal: '385310' },
    { name: 'Nenava', code: 'LOC-DHN-02', taluka: 'Dhanera', type: 'VILLAGE', lat: 24.5500, lng: 72.0600, postal: '385310' },
    { name: 'Sotambla', code: 'LOC-DHN-03', taluka: 'Dhanera', type: 'VILLAGE', lat: 24.4800, lng: 72.0100, postal: '385310' },
    { name: 'Ravi', code: 'LOC-DHN-04', taluka: 'Dhanera', type: 'VILLAGE', lat: 24.5300, lng: 71.9700, postal: '385310' },
    { name: 'Jivana', code: 'LOC-DHN-05', taluka: 'Dhanera', type: 'VILLAGE', lat: 24.4900, lng: 72.0700, postal: '385310' },
    { name: 'Karja', code: 'LOC-DHN-06', taluka: 'Dhanera', type: 'VILLAGE', lat: 24.5600, lng: 71.9900, postal: '385310' },

    // --- 4. Dantiwada Taluka ---
    { name: 'Dantiwada', code: 'LOC-DAN-01', taluka: 'Dantiwada', type: 'VILLAGE', lat: 24.3411, lng: 72.3333, postal: '385505' },
    { name: 'Panthawada', code: 'LOC-DAN-02', taluka: 'Dantiwada', type: 'VILLAGE', lat: 24.4500, lng: 72.2300, postal: '385545' },
    { name: 'Nilpur', code: 'LOC-DAN-03', taluka: 'Dantiwada', type: 'VILLAGE', lat: 24.3600, lng: 72.3100, postal: '385505' },
    { name: 'Gangudra', code: 'LOC-DAN-04', taluka: 'Dantiwada', type: 'VILLAGE', lat: 24.3200, lng: 72.3600, postal: '385505' },
    { name: 'Bhakhar Moti', code: 'LOC-DAN-05', taluka: 'Dantiwada', type: 'VILLAGE', lat: 24.3800, lng: 72.3000, postal: '385505' },

    // --- 5. Vadgam Taluka ---
    { name: 'Vadgam', code: 'LOC-VAD-01', taluka: 'Vadgam', type: 'VILLAGE', lat: 24.0886, lng: 72.5457, postal: '385410' },
    { name: 'Chhapi', code: 'LOC-VAD-02', taluka: 'Vadgam', type: 'VILLAGE', lat: 23.9833, lng: 72.4167, postal: '385210' },
    { name: 'Memadpur', code: 'LOC-VAD-03', taluka: 'Vadgam', type: 'VILLAGE', lat: 24.0300, lng: 72.4900, postal: '385410' },
    { name: 'Majadar', code: 'LOC-VAD-04', taluka: 'Vadgam', type: 'VILLAGE', lat: 24.0600, lng: 72.5200, postal: '385410' },
    { name: 'Pilucha', code: 'LOC-VAD-05', taluka: 'Vadgam', type: 'VILLAGE', lat: 24.0700, lng: 72.4600, postal: '385410' },

    // --- 6. Danta Taluka ---
    { name: 'Ambaji', code: 'LOC-DANTA-01', taluka: 'Danta', type: 'CITY', lat: 24.3314, lng: 72.8524, postal: '385110' },
    { name: 'Danta', code: 'LOC-DANTA-02', taluka: 'Danta', type: 'VILLAGE', lat: 24.1873, lng: 72.7844, postal: '385120' },
    { name: 'Koteshwar', code: 'LOC-DANTA-03', taluka: 'Danta', type: 'VILLAGE', lat: 24.3600, lng: 72.8900, postal: '385110' },
    { name: 'Motasada', code: 'LOC-DANTA-04', taluka: 'Danta', type: 'VILLAGE', lat: 24.1600, lng: 72.8200, postal: '385120' },

    // --- 7. Hadad Taluka ---
    { name: 'Hadad', code: 'LOC-HAD-01', taluka: 'Hadad', type: 'VILLAGE', lat: 24.3218, lng: 72.9312, postal: '385130' },
    { name: 'Kheroj', code: 'LOC-HAD-02', taluka: 'Hadad', type: 'VILLAGE', lat: 24.2800, lng: 72.9600, postal: '385130' },
    { name: 'Sanali', code: 'LOC-HAD-03', taluka: 'Hadad', type: 'VILLAGE', lat: 24.3500, lng: 72.9100, postal: '385130' },

    // --- 8. Amirgadh Taluka ---
    { name: 'Amirgadh', code: 'LOC-AMI-01', taluka: 'Amirgadh', type: 'VILLAGE', lat: 24.4222, lng: 72.6373, postal: '385135' },
    { name: 'Iqbalgadh', code: 'LOC-AMI-02', taluka: 'Amirgadh', type: 'VILLAGE', lat: 24.3800, lng: 72.5600, postal: '385135' },
    { name: 'Virampur', code: 'LOC-AMI-03', taluka: 'Amirgadh', type: 'VILLAGE', lat: 24.4600, lng: 72.6700, postal: '385135' },

    // --- 9. Kankrej Taluka ---
    { name: 'Shihori', code: 'LOC-KAN-01', taluka: 'Kankrej', type: 'VILLAGE', lat: 23.9056, lng: 71.7997, postal: '385550' },
    { name: 'Thara', code: 'LOC-KAN-02', taluka: 'Kankrej', type: 'CITY', lat: 23.9800, lng: 71.8200, postal: '385555' },
    { name: 'Raner', code: 'LOC-KAN-03', taluka: 'Kankrej', type: 'VILLAGE', lat: 23.9200, lng: 71.8500, postal: '385550' },
    { name: 'Kamboi', code: 'LOC-KAN-04', taluka: 'Kankrej', type: 'VILLAGE', lat: 23.8800, lng: 71.7600, postal: '385550' },

    // --- 10. Ogad Taluka ---
    { name: 'Ogad', code: 'LOC-OGD-01', taluka: 'Ogad', type: 'VILLAGE', lat: 24.0620, lng: 72.1000, postal: '385535' },
    { name: 'Ratanpur', code: 'LOC-OGD-02', taluka: 'Ogad', type: 'VILLAGE', lat: 24.0400, lng: 72.0800, postal: '385535' },
    { name: 'Bhilvan', code: 'LOC-OGD-03', taluka: 'Ogad', type: 'VILLAGE', lat: 24.0900, lng: 72.1200, postal: '385535' },
    { name: 'Kasari', code: 'LOC-OGD-04', taluka: 'Ogad', type: 'VILLAGE', lat: 24.0200, lng: 72.1500, postal: '385535' },
  ];

  const createdCities = {};
  const createdVillages = {};
  const createdAreas = [];

  for (const loc of locationsData) {
    if (loc.type === 'CITY') {
      let city = await prisma.city.findFirst({ where: { code: loc.code } });
      if (!city) {
        city = await prisma.city.create({
          data: {
            districtId: distBanaskantha.id,
            name: loc.name,
            code: loc.code,
            taluka: loc.taluka,
            latitude: loc.lat,
            longitude: loc.lng,
            createdBy: superAdmin.id,
          },
        });
      } else {
        city = await prisma.city.update({
          where: { id: city.id },
          data: { taluka: loc.taluka, latitude: loc.lat, longitude: loc.lng },
        });
      }
      createdCities[loc.code] = city;

      // Create primary area for city
      const areaCode = `AREA-${loc.code}`;
      let area = await prisma.area.findFirst({ where: { code: areaCode } });
      if (!area) {
        area = await prisma.area.create({
          data: {
            cityId: city.id,
            name: `${loc.name} Main Urban Area`,
            code: areaCode,
            taluka: loc.taluka,
            postalCode: loc.postal,
            latitude: loc.lat,
            longitude: loc.lng,
            createdBy: superAdmin.id,
          },
        });
      } else {
        area = await prisma.area.update({
          where: { id: area.id },
          data: { taluka: loc.taluka, latitude: loc.lat, longitude: loc.lng, postalCode: loc.postal },
        });
      }
      createdAreas.push(area);
    } else {
      let village = await prisma.village.findFirst({ where: { code: loc.code } });
      if (!village) {
        village = await prisma.village.create({
          data: {
            districtId: distBanaskantha.id,
            name: loc.name,
            code: loc.code,
            taluka: loc.taluka,
            latitude: loc.lat,
            longitude: loc.lng,
            createdBy: superAdmin.id,
          },
        });
      } else {
        village = await prisma.village.update({
          where: { id: village.id },
          data: { taluka: loc.taluka, latitude: loc.lat, longitude: loc.lng },
        });
      }
      createdVillages[loc.code] = village;

      // Create primary area for village
      const areaCode = `AREA-${loc.code}`;
      let area = await prisma.area.findFirst({ where: { code: areaCode } });
      if (!area) {
        area = await prisma.area.create({
          data: {
            villageId: village.id,
            name: `${loc.name} Village Center`,
            code: areaCode,
            taluka: loc.taluka,
            postalCode: loc.postal,
            latitude: loc.lat,
            longitude: loc.lng,
            createdBy: superAdmin.id,
          },
        });
      } else {
        area = await prisma.area.update({
          where: { id: area.id },
          data: { taluka: loc.taluka, latitude: loc.lat, longitude: loc.lng, postalCode: loc.postal },
        });
      }
      createdAreas.push(area);
    }
  }

  // Add specific localities for major cities (Palanpur, Deesa, Ambaji, Dhanera)
  const subAreasData = [
    { cityCode: 'LOC-PAL-01', name: 'Delhi Gate & Ganj Bazar', code: 'AREA-PAL-DELHI', taluka: 'Palanpur', lat: 24.1750, lng: 72.4310, postal: '385001' },
    { cityCode: 'LOC-PAL-01', name: 'Railway Station Road & Bus Terminal', code: 'AREA-PAL-STATION', taluka: 'Palanpur', lat: 24.1680, lng: 72.4390, postal: '385001' },
    { cityCode: 'LOC-PAL-01', name: 'Palanpur GIDC Industrial Estate', code: 'AREA-PAL-GIDC', taluka: 'Palanpur', lat: 24.1910, lng: 72.4180, postal: '385002' },
    { cityCode: 'LOC-DEE-01', name: 'Risala Bazar & Town Hall', code: 'AREA-DEE-RISALA', taluka: 'Deesa', lat: 24.2620, lng: 72.1830, postal: '385535' },
    { cityCode: 'LOC-DEE-01', name: 'Deesa Cold Storage Agro Belt', code: 'AREA-DEE-COLD', taluka: 'Deesa', lat: 24.2490, lng: 72.1750, postal: '385535' },
    { cityCode: 'LOC-DANTA-01', name: 'Ambaji Temple Complex & Bazar', code: 'AREA-AMB-TEMPLE', taluka: 'Danta', lat: 24.3330, lng: 72.8510, postal: '385110' },
    { cityCode: 'LOC-DHN-01', name: 'Dhanera GIDC & APMC Yard', code: 'AREA-DHN-APMC', taluka: 'Dhanera', lat: 24.5180, lng: 72.0280, postal: '385310' },
  ];

  for (const sa of subAreasData) {
    const parentCity = createdCities[sa.cityCode];
    if (parentCity) {
      let area = await prisma.area.findFirst({ where: { code: sa.code } });
      if (!area) {
        area = await prisma.area.create({
          data: {
            cityId: parentCity.id,
            name: sa.name,
            code: sa.code,
            taluka: sa.taluka,
            postalCode: sa.postal,
            latitude: sa.lat,
            longitude: sa.lng,
            createdBy: superAdmin.id,
          },
        });
      } else {
        area = await prisma.area.update({
          where: { id: area.id },
          data: { taluka: sa.taluka, latitude: sa.lat, longitude: sa.lng, postalCode: sa.postal },
        });
      }
      createdAreas.push(area);
    }
  }

  console.log(`Created/verified ${Object.keys(createdCities).length} cities, ${Object.keys(createdVillages).length} villages, and ${createdAreas.length} areas across Banaskantha.`);

  // 5. Feeders
  const feedersData = [
    { name: 'UGVCL Palanpur 11kV City Feeder', code: 'FDR-PAL-11KV-01', deptId: deptPalanpur.id, desc: 'Supplies Palanpur central commercial and civil hospital circle' },
    { name: 'UGVCL Palanpur GIDC 11kV Feeder', code: 'FDR-PAL-11KV-02', deptId: deptPalanpur.id, desc: 'Dedicated line for Palanpur GIDC textile & diamond cutting units' },
    { name: 'UGVCL Deesa 22kV Town Feeder', code: 'FDR-DEE-22KV-01', deptId: deptDeesa.id, desc: 'Primary town grid and residential substations of Deesa' },
    { name: 'UGVCL Deesa Agricultural Agro-Belt Feeder', code: 'FDR-DEE-AGR-02', deptId: deptDeesa.id, desc: 'High-capacity rural feeder supplying agricultural potato cold storages' },
    { name: 'UGVCL Dhanera Substation 11kV Feeder', code: 'FDR-DHN-11KV-01', deptId: deptDeesa.id, desc: 'Supplies Dhanera municipality and APMC market yards' },
    { name: 'GETCO Ambaji 66/11kV Grid Feeder', code: 'FDR-AMB-66KV-01', deptId: deptGetco.id, desc: '66kV primary feeder catering to Ambaji Temple town and Gabbar Hill' },
    { name: 'UGVCL Vadgam-Chhapi 11kV Feeder', code: 'FDR-VAD-11KV-01', deptId: deptPalanpur.id, desc: 'Vadgam block line connecting Chhapi and rural artisan clusters' },
    { name: 'UGVCL Shihori-Thara 11kV Feeder', code: 'FDR-KAN-11KV-01', deptId: deptDeesa.id, desc: 'Kankrej sub-division feeder serving Shihori and Thara market' },
    { name: 'UGVCL Dantiwada Dam Hydro & Rural Feeder', code: 'FDR-DAN-11KV-01', deptId: deptPalanpur.id, desc: 'Hydro auxiliary and rural belt feeding Dantiwada agricultural university' },
    { name: 'UGVCL Hadad Tribal Belt Feeder', code: 'FDR-HAD-11KV-01', deptId: deptGetco.id, desc: 'Eastern border feeder catering to hilly forested rural habitations' },
  ];

  const createdFeeders = {};
  for (const f of feedersData) {
    let feeder = await prisma.feeder.findFirst({ where: { feederCode: f.code } });
    if (!feeder) {
      feeder = await prisma.feeder.create({
        data: {
          name: f.name,
          feederCode: f.code,
          departmentId: f.deptId,
          description: f.desc,
          isActive: true,
          createdBy: superAdmin.id,
        },
      });
    }
    createdFeeders[f.code] = feeder;
  }

  // Link Feeders to Areas
  const feederAreaMappings = [
    { feederCode: 'FDR-PAL-11KV-01', areaCode: 'AREA-LOC-PAL-01' },
    { feederCode: 'FDR-PAL-11KV-01', areaCode: 'AREA-PAL-DELHI' },
    { feederCode: 'FDR-PAL-11KV-01', areaCode: 'AREA-PAL-STATION' },
    { feederCode: 'FDR-PAL-11KV-02', areaCode: 'AREA-PAL-GIDC' },
    { feederCode: 'FDR-PAL-11KV-02', areaCode: 'AREA-LOC-PAL-03' }, // Malan
    { feederCode: 'FDR-DEE-22KV-01', areaCode: 'AREA-LOC-DEE-01' },
    { feederCode: 'FDR-DEE-22KV-01', areaCode: 'AREA-DEE-RISALA' },
    { feederCode: 'FDR-DEE-AGR-02', areaCode: 'AREA-DEE-COLD' },
    { feederCode: 'FDR-DEE-AGR-02', areaCode: 'AREA-LOC-DEE-02' }, // Bhildi
    { feederCode: 'FDR-DEE-AGR-02', areaCode: 'AREA-LOC-DEE-03' }, // Rajpur
    { feederCode: 'FDR-DEE-AGR-02', areaCode: 'AREA-LOC-DEE-04' }, // Lorwada
    { feederCode: 'FDR-DHN-11KV-01', areaCode: 'AREA-LOC-DHN-01' },
    { feederCode: 'FDR-DHN-11KV-01', areaCode: 'AREA-DHN-APMC' },
    { feederCode: 'FDR-DHN-11KV-01', areaCode: 'AREA-LOC-DHN-02' }, // Nenava
    { feederCode: 'FDR-AMB-66KV-01', areaCode: 'AREA-LOC-DANTA-01' },
    { feederCode: 'FDR-AMB-66KV-01', areaCode: 'AREA-AMB-TEMPLE' },
    { feederCode: 'FDR-VAD-11KV-01', areaCode: 'AREA-LOC-VAD-01' },
    { feederCode: 'FDR-VAD-11KV-01', areaCode: 'AREA-LOC-VAD-02' }, // Chhapi
    { feederCode: 'FDR-KAN-11KV-01', areaCode: 'AREA-LOC-KAN-01' }, // Shihori
    { feederCode: 'FDR-KAN-11KV-01', areaCode: 'AREA-LOC-KAN-02' }, // Thara
    { feederCode: 'FDR-DAN-11KV-01', areaCode: 'AREA-LOC-DAN-01' }, // Dantiwada
    { feederCode: 'FDR-HAD-11KV-01', areaCode: 'AREA-LOC-HAD-01' }, // Hadad
  ];

  for (const map of feederAreaMappings) {
    const feeder = createdFeeders[map.feederCode];
    const area = createdAreas.find((a) => a.code === map.areaCode);
    if (feeder && area) {
      const existing = await prisma.feederArea.findFirst({
        where: { feederId: feeder.id, areaId: area.id, is_deleted: false },
      });
      if (!existing) {
        await prisma.feederArea.create({
          data: {
            feederId: feeder.id,
            areaId: area.id,
            createdBy: superAdmin.id,
          },
        });
      }
    }
  }

  // 6. Assign Employees to Areas
  const palanpurArea = createdAreas.find((a) => a.code === 'AREA-PAL-DELHI');
  if (palanpurArea) {
    const existingAssign = await prisma.employeeAreaAssignment.findFirst({
      where: { userId: empPalanpur.id, areaId: palanpurArea.id },
    });
    if (!existingAssign) {
      await prisma.employeeAreaAssignment.create({
        data: {
          userId: empPalanpur.id,
          areaId: palanpurArea.id,
          departmentId: deptPalanpur.id,
          createdBy: superAdmin.id,
        },
      });
    }
  }

  const deesaArea = createdAreas.find((a) => a.code === 'AREA-DEE-COLD');
  if (deesaArea) {
    const existingAssign = await prisma.employeeAreaAssignment.findFirst({
      where: { userId: empDeesa.id, areaId: deesaArea.id },
    });
    if (!existingAssign) {
      await prisma.employeeAreaAssignment.create({
        data: {
          userId: empDeesa.id,
          areaId: deesaArea.id,
          departmentId: deptDeesa.id,
          createdBy: superAdmin.id,
        },
      });
    }
  }

  // 7. Realistic Outage Demo Scenarios (Sections 7 & 8 of Prompt)
  // Scenario 1: ACTIVE EMERGENCY OUTAGE (Palanpur City Delhi Gate)
  const areaPalDelhi = createdAreas.find((a) => a.code === 'AREA-PAL-DELHI') || createdAreas[0];
  const areaPalStation = createdAreas.find((a) => a.code === 'AREA-PAL-STATION') || createdAreas[1];
  const feederPal = createdFeeders['FDR-PAL-11KV-01'];

  const outage1 = await prisma.outage.upsert({
    where: { outageNumber: 'OUT-BK-2026-001' },
    update: {},
    create: {
      outageNumber: 'OUT-BK-2026-001',
      title: '[DEMO] Emergency 11kV Underground Cable Fault near Delhi Gate',
      description: 'Underground high-tension feeder tripped following municipal drainage excavation damage near Delhi Gate Circle. Repair crew dispatched.',
      outageType: 'EMERGENCY',
      status: 'ACTIVE',
      priority: 'HIGH',
      reason: 'Municipal mechanical excavation snapped armored 11kV feeder section',
      departmentId: deptPalanpur.id,
      feederId: feederPal ? feederPal.id : null,
      actualStartAt: new Date(Date.now() - 45 * 60 * 1000), // 45 mins ago
      estimatedRestorationAt: new Date(Date.now() + 3 * 3600 * 1000), // 3 hours from now
      publishedAt: new Date(Date.now() - 40 * 60 * 1000),
      createdBy: empPalanpur.id,
      updatedBy: empPalanpur.id,
    },
  });

  // Link affected areas for Outage 1
  for (const a of [areaPalDelhi, areaPalStation]) {
    const exists = await prisma.outageAffectedArea.findFirst({
      where: { outageId: outage1.id, areaId: a.id },
    });
    if (!exists) {
      await prisma.outageAffectedArea.create({
        data: {
          outageId: outage1.id,
          areaId: a.id,
          notes: 'Delhi Gate commercial and civil hospital feeder loop',
          createdBy: empPalanpur.id,
        },
      });
    }
  }

  // Timeline update for Outage 1
  await prisma.outageUpdate.create({
    data: {
      outageId: outage1.id,
      previousStatus: 'ACTIVE',
      newStatus: 'ACTIVE',
      updateType: 'PROGRESS_UPDATE',
      message: '[DEMO UPDATE] Emergency line patrol located fault point 120m south of Delhi Gate. Cable jointing van arrived on site.',
      newEstimatedRestorationAt: new Date(Date.now() + 3 * 3600 * 1000),
      createdBy: empPalanpur.id,
    },
  });

  // Scenario 2: SCHEDULED FUTURE MAINTENANCE (Ambaji Temple Town)
  const areaAmbTemple = createdAreas.find((a) => a.code === 'AREA-AMB-TEMPLE') || createdAreas[0];
  const areaAmbCity = createdAreas.find((a) => a.code === 'AREA-LOC-DANTA-01') || createdAreas[0];
  const feederAmb = createdFeeders['FDR-AMB-66KV-01'];

  const scheduledStart2 = new Date(Date.now() + 24 * 3600 * 1000); // Tomorrow
  scheduledStart2.setHours(9, 0, 0, 0);
  const scheduledEnd2 = new Date(scheduledStart2.getTime() + 5 * 3600 * 1000); // 5 hours duration

  const outage2 = await prisma.outage.upsert({
    where: { outageNumber: 'OUT-BK-2026-002' },
    update: {},
    create: {
      outageNumber: 'OUT-BK-2026-002',
      title: '[DEMO] Scheduled 66kV Substation Busbar & Isolator Servicing',
      description: 'Annual preventive maintenance and thermographic testing of 66kV GETCO substation busbars ahead of Chaitra Navratri pilgrim influx.',
      outageType: 'PLANNED',
      status: 'SCHEDULED',
      priority: 'MEDIUM',
      reason: 'Routine preventive maintenance and busbar refurbishment',
      departmentId: deptGetco.id,
      feederId: feederAmb ? feederAmb.id : null,
      scheduledStartAt: scheduledStart2,
      scheduledEndAt: scheduledEnd2,
      estimatedRestorationAt: scheduledEnd2,
      publishedAt: new Date(),
      createdBy: deptAdmin1.id,
      updatedBy: deptAdmin1.id,
    },
  });

  for (const a of [areaAmbTemple, areaAmbCity]) {
    const exists = await prisma.outageAffectedArea.findFirst({
      where: { outageId: outage2.id, areaId: a.id },
    });
    if (!exists) {
      await prisma.outageAffectedArea.create({
        data: {
          outageId: outage2.id,
          areaId: a.id,
          notes: 'Ambaji Temple complex and municipal commercial market',
          createdBy: deptAdmin1.id,
        },
      });
    }
  }

  // Scenario 3: MULTI-VILLAGE AGRICULTURAL BELT OUTAGE (Deesa - Active / In Progress)
  const areaDeesaCold = createdAreas.find((a) => a.code === 'AREA-DEE-COLD') || createdAreas[0];
  const areaBhildi = createdAreas.find((a) => a.code === 'AREA-LOC-DEE-02') || createdAreas[0];
  const areaRajpur = createdAreas.find((a) => a.code === 'AREA-LOC-DEE-03') || createdAreas[0];
  const feederDeesaAgr = createdFeeders['FDR-DEE-AGR-02'];

  const outage3 = await prisma.outage.upsert({
    where: { outageNumber: 'OUT-BK-2026-003' },
    update: {},
    create: {
      outageNumber: 'OUT-BK-2026-003',
      title: '[DEMO] Storm-Induced Conductor Snapping across Deesa Farming Belt',
      description: 'Severe squall caused 22kV overhead conductor rupture between Deesa rural towers 44 and 49, affecting farm potato cold storage lines.',
      outageType: 'EMERGENCY',
      status: 'ACTIVE',
      priority: 'CRITICAL',
      reason: 'Conductor rupture due to falling eucalyptus tree branches during sudden windstorm',
      departmentId: deptDeesa.id,
      feederId: feederDeesaAgr ? feederDeesaAgr.id : null,
      actualStartAt: new Date(Date.now() - 2 * 3600 * 1000),
      estimatedRestorationAt: new Date(Date.now() + 4 * 3600 * 1000),
      publishedAt: new Date(Date.now() - 110 * 60 * 1000),
      createdBy: deptAdmin2.id,
      updatedBy: empDeesa.id,
    },
  });

  for (const a of [areaDeesaCold, areaBhildi, areaRajpur]) {
    const exists = await prisma.outageAffectedArea.findFirst({
      where: { outageId: outage3.id, areaId: a.id },
    });
    if (!exists) {
      await prisma.outageAffectedArea.create({
        data: {
          outageId: outage3.id,
          areaId: a.id,
          notes: 'Cold storage agro corridor and agricultural pump connections',
          createdBy: deptAdmin2.id,
        },
      });
    }
  }

  await prisma.outageUpdate.create({
    data: {
      outageId: outage3.id,
      previousStatus: 'ACTIVE',
      newStatus: 'ACTIVE',
      updateType: 'REPAIR_CREW_ON_SITE',
      message: '[DEMO UPDATE] Deesa emergency team cleared fallen timber. Restringing 3 spans of AAAC conductor underway.',
      createdBy: empDeesa.id,
    },
  });

  // Scenario 4: RESTORATION ESTIMATED / PARTIALLY RESTORED OUTAGE (Dhanera Substation Transformer)
  const areaDhnApmc = createdAreas.find((a) => a.code === 'AREA-DHN-APMC') || createdAreas[0];
  const areaNenava = createdAreas.find((a) => a.code === 'AREA-LOC-DHN-02') || createdAreas[0];
  const feederDhn = createdFeeders['FDR-DHN-11KV-01'];

  const outage4 = await prisma.outage.upsert({
    where: { outageNumber: 'OUT-BK-2026-004' },
    update: {},
    create: {
      outageNumber: 'OUT-BK-2026-004',
      title: '[DEMO] Transformer Surge Arrestor Burst at Dhanera APMC Feeder',
      description: 'Lightning surge damaged 250kVA step-down transformer. Mobile emergency trolley transformer deployed to restore APMC grain terminal; rural residential feeder section remains under repair.',
      outageType: 'EMERGENCY',
      status: 'RESTORATION_ESTIMATED',
      priority: 'HIGH',
      reason: 'Lightning impulse flashover damaged bushing and surge arrestor',
      departmentId: deptDeesa.id,
      feederId: feederDhn ? feederDhn.id : null,
      actualStartAt: new Date(Date.now() - 5 * 3600 * 1000),
      estimatedRestorationAt: new Date(Date.now() + 2 * 3600 * 1000),
      publishedAt: new Date(Date.now() - 280 * 60 * 1000),
      createdBy: deptAdmin2.id,
      updatedBy: deptAdmin2.id,
    },
  });

  for (const a of [areaDhnApmc, areaNenava]) {
    const exists = await prisma.outageAffectedArea.findFirst({
      where: { outageId: outage4.id, areaId: a.id },
    });
    if (!exists) {
      await prisma.outageAffectedArea.create({
        data: {
          outageId: outage4.id,
          areaId: a.id,
          notes: 'APMC market yard restored via mobile trolley; Nenava rural section pending.',
          createdBy: deptAdmin2.id,
        },
      });
    }
  }

  await prisma.outageUpdate.create({
    data: {
      outageId: outage4.id,
      previousStatus: 'ACTIVE',
      newStatus: 'RESTORATION_ESTIMATED',
      updateType: 'STATUS_CHANGE',
      message: '[DEMO UPDATE] APMC Commercial Yard re-energized via bypass trolley. Nenava rural link expected restoration within 2 hours.',
      newEstimatedRestorationAt: new Date(Date.now() + 2 * 3600 * 1000),
      createdBy: deptAdmin2.id,
    },
  });

  // Scenario 5: RESTORED OUTAGE (Vadgam-Chhapi Maintenance)
  const areaChhapi = createdAreas.find((a) => a.code === 'AREA-LOC-VAD-02') || createdAreas[0];
  const feederVad = createdFeeders['FDR-VAD-11KV-01'];

  const outage5 = await prisma.outage.upsert({
    where: { outageNumber: 'OUT-BK-2026-005' },
    update: {},
    create: {
      outageNumber: 'OUT-BK-2026-005',
      title: '[DEMO] Scheduled Pre-Monsoon Line Jumper & Tree Trimming in Vadgam-Chhapi',
      description: 'Systematic branch pruning and replacement of weathered pin insulators along the 11kV Vadgam highway corridor.',
      outageType: 'PLANNED',
      status: 'RESTORED',
      priority: 'LOW',
      reason: 'Planned pre-monsoon maintenance completed according to SOP',
      departmentId: deptPalanpur.id,
      feederId: feederVad ? feederVad.id : null,
      actualStartAt: new Date(Date.now() - 8 * 3600 * 1000),
      actualRestorationAt: new Date(Date.now() - 2 * 3600 * 1000),
      publishedAt: new Date(Date.now() - 9 * 3600 * 1000),
      createdBy: deptAdmin1.id,
      updatedBy: empPalanpur.id,
    },
  });

  const exAffVad = await prisma.outageAffectedArea.findFirst({
    where: { outageId: outage5.id, areaId: areaChhapi.id },
  });
  if (!exAffVad) {
    await prisma.outageAffectedArea.create({
      data: {
        outageId: outage5.id,
        areaId: areaChhapi.id,
        notes: 'Chhapi highway market successfully energized after line clearance.',
        createdBy: deptAdmin1.id,
      },
    });
  }

  // 8. Notifications
  await prisma.notification.create({
    data: {
      userId: superAdmin.id,
      title: '[DEMO] System Initialized with Banaskantha Geographic Dataset',
      message: 'Banaskantha district infrastructure active across all 10 official talukas: Palanpur, Vadgam, Danta, Hadad, Amirgadh, Deesa, Kankrej, Ogad, Dhanera, and Dantiwada.',
      notificationType: 'SYSTEM',
      isRead: false,
      createdBy: superAdmin.id,
    },
  });

  // 9. Audit Log
  await prisma.auditLog.create({
    data: {
      actorId: superAdmin.id,
      actorType: 'USER',
      action: 'DATABASE_SEED',
      entityType: 'SYSTEM',
      entityId: distBanaskantha.id,
      metadata: {
        district: 'Banaskantha',
        state: 'Gujarat',
        talukasSeeded: 10,
        locationsSeeded: locationsData.length,
        outagesCreated: 5,
        environment: 'DEVELOPMENT',
      },
      ipAddress: '127.0.0.1',
      userAgent: 'PowerGrid-SeedScript/2.0',
      createdBy: superAdmin.id,
    },
  });

  console.log('--- Banaskantha Database Seed Completed Successfully ---');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
