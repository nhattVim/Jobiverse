const path = require('path')
const mongoose = require('mongoose')
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') })

const Major = require('../models/Major')
const Specialization = require('../models/Specialization')
const Account = require('../models/Account')
const CV = require('../models/CV')
const CVUpload = require('../models/CVUpload')
const Employer = require('../models/Employer')
const Favorite = require('../models/Favorite')
const Notification = require('../models/Notification')
const Project = require('../models/Project')
const Student = require('../models/Student')
const Report = require('../models/Report')
const ContactMessage = require('../models/ContactMessage')
const Newsletter = require('../models/Newsletter')

const majorsData = require('./majorsData.json')

function makeMonogramSvg(initials, bgFrom, bgTo) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bgFrom}"/>
      <stop offset="100%" stop-color="${bgTo}"/>
    </linearGradient>
  </defs>
  <rect width="128" height="128" rx="28" fill="url(#g)"/>
  <text x="64" y="75" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="44" font-weight="700" fill="#ffffff">${initials}</text>
</svg>`
  return {
    data: Buffer.from(svg, 'utf8'),
    contentType: 'image/svg+xml'
  }
}

function daysFromNow(days) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000)
}

async function seedAll() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not defined in backend/.env')
  }

  await mongoose.connect(process.env.MONGO_URI)
  console.log('✅ Đã kết nối MongoDB Atlas')

  try {
    await Promise.all([
      Account.deleteMany({}),
      CV.deleteMany({}),
      CVUpload.deleteMany({}),
      Employer.deleteMany({}),
      Favorite.deleteMany({}),
      Major.deleteMany({}),
      Notification.deleteMany({}),
      Project.deleteMany({}),
      Specialization.deleteMany({}),
      Student.deleteMany({}),
      Report.deleteMany({}),
      ContactMessage.deleteMany({}),
      Newsletter.deleteMany({})
    ])
    console.log('🗑️  Đã xóa sạch toàn bộ dữ liệu nháp cũ')

    // 1. Seed Majors & Specializations
    const majorMap = new Map()
    const specMap = new Map()

    for (const majorItem of majorsData) {
      const major = await Major.create({
        name: majorItem.name,
        description: majorItem.description
      })
      majorMap.set(major.name, major)

      for (const specItem of majorItem.specializations) {
        const spec = await Specialization.create({
          name: specItem.name,
          description: specItem.description,
          major: major._id
        })
        specMap.set(spec.name, spec)
      }
    }

    const M = (name) => majorMap.get(name)?._id
    const S = (name) => specMap.get(name)?._id

    // 2. Seed Admin Account
    const defaultPassword = process.env.SEED_PASSWORD || '123456'
    const adminAccount = await Account.create({
      role: 'admin',
      authProvider: 'local',
      email: 'admin@jobiverse.vn',
      phoneNumber: '0901000001',
      password: defaultPassword,
      profile: true,
      avatar: makeMonogramSvg('AD', '#0f172a', '#1d4ed8')
    })

    // 3. Seed Employers (4 verified, 2 pending for Admin verification testing)
    const employerSeeds = [
      {
        email: 'hr@fptsoftware.vn',
        phone: '02563846111',
        avatar: makeMonogramSvg('FS', '#1d4ed8', '#2563eb'),
        businessScale: 'Companies',
        companyName: 'FPT Software Quy Nhơn',
        representativeName: 'Nguyễn Thanh Hải',
        position: 'Trưởng phòng Tuyển dụng Miền Trung',
        industry: 'Công nghệ phần mềm & AI',
        companySize: '500 – 1000+ nhân sự',
        website: 'https://fptsoftware.com',
        prove: '0101601092',
        address: 'Khu đô thị Khoa học Quy Hòa, Phường Ghềnh Ráng, TP. Quy Nhơn, Bình Định',
        companyInfo:
          'Trung tâm nghiên cứu AI và phát triển phần mềm trọng điểm của FPT Software tại Quy Nhơn, thường xuyên tiếp nhận sinh viên thực tập và triển khai dự án toàn cầu.',
        interests: ['Trí tuệ nhân tạo', 'Web & Cloud', 'Thực tập sinh CNTT'],
        verificationStatus: 'verified',
        verifiedAt: daysFromNow(-45)
      },
      {
        email: 'tuyendung@tma.vn',
        phone: '02563891234',
        avatar: makeMonogramSvg('TM', '#0369a1', '#0284c7'),
        businessScale: 'Companies',
        companyName: 'TMA Solutions Bình Định',
        representativeName: 'Trần Minh Quân',
        position: 'Chuyên viên Nhân sự cấp cao',
        industry: 'Phát triển phần mềm & Viễn thông',
        companySize: '200 – 500 nhân sự',
        website: 'https://tmasolutions.vn',
        prove: '0301432258',
        address: 'Công viên Sáng tạo TMA, Khu vực 2, Phường Ghềnh Ráng, TP. Quy Nhơn, Bình Định',
        companyInfo:
          'Doanh nghiệp xuất khẩu phần mềm hàng đầu Việt Nam với thế mạnh về Viễn thông, IoT, Hệ thống nhúng và Kiểm thử tự động.',
        interests: ['IoT & Nhúng', 'QA Automation', 'Fresher CNTT'],
        verificationStatus: 'verified',
        verifiedAt: daysFromNow(-30)
      },
      {
        email: 'careers@vngcloud.vn',
        phone: '02839623888',
        avatar: makeMonogramSvg('VN', '#ea580c', '#f97316'),
        businessScale: 'Companies',
        companyName: 'VNG Digital Business',
        representativeName: 'Lê Ngọc Anh',
        position: 'Talent Acquisition Lead',
        industry: 'Công nghệ & Điện toán đám mây',
        companySize: '1000+ nhân sự',
        website: 'https://vngcloud.vn',
        prove: '0303490096',
        address: 'VNG Campus, Khu chế xuất Tân Thuận, Quận 7, TP. Hồ Chí Minh',
        companyInfo:
          'Khối giải pháp chuyển đổi số, Cloud và AI dành cho doanh nghiệp thuộc VNG Corporation, mở rộng cộng tác dự án từ xa cho sinh viên tài năng trên toàn quốc.',
        interests: ['Backend Node.js', 'Mobile Flutter', 'Cloud Computing'],
        verificationStatus: 'verified',
        verifiedAt: daysFromNow(-20)
      },
      {
        email: 'hr@misa.vn',
        phone: '02437959595',
        avatar: makeMonogramSvg('MI', '#0284c7', '#1e40af'),
        businessScale: 'Companies',
        companyName: 'Công ty Cổ phần MISA',
        representativeName: 'Phạm Thu Hà',
        position: 'Phó ban Tuyển dụng & Đào tạo',
        industry: 'Phần mềm Kế toán, Tài chính & Quản trị',
        companySize: '1000+ nhân sự',
        website: 'https://misa.vn',
        prove: '0101243150',
        address: 'Tòa nhà Technosoft, Phố Duy Tân, Quận Cầu Giấy, Hà Nội',
        companyInfo:
          'Đơn vị tiên phong nền tảng quản trị doanh nghiệp hợp nhất và phần mềm kế toán – tài chính số tại Việt Nam.',
        interests: ['Data Analytics', 'Kế toán doanh nghiệp', 'Tài chính'],
        verificationStatus: 'verified',
        verifiedAt: daysFromNow(-15)
      },
      {
        email: 'jobs@sunshinecreative.vn',
        phone: '02363889900',
        avatar: makeMonogramSvg('SC', '#7c3aed', '#9333ea'),
        businessScale: 'Companies',
        companyName: 'Sunshine Creative Agency',
        representativeName: 'Đỗ Hoàng Phúc',
        position: 'Creative Director',
        industry: 'Thiết kế UI/UX & Truyền thông số',
        companySize: '50 – 100 nhân sự',
        website: 'https://sunshinecreative.vn',
        prove: '0402187654',
        address: 'Tầng 6, 45 Nguyễn Văn Linh, Quận Hải Châu, Đà Nẵng',
        companyInfo:
          'Agency sáng tạo chuyên thiết kế nhận diện thương hiệu, giao diện sản phẩm số (UI/UX) và chiến dịch Digital Marketing cho các thương hiệu trẻ.',
        interests: ['UI/UX Design', 'Content Marketing', 'Branding'],
        verificationStatus: 'pending'
      },
      {
        email: 'contact@horizonedu.vn',
        phone: '02873001999',
        avatar: makeMonogramSvg('HE', '#059669', '#10b981'),
        businessScale: 'Companies',
        companyName: 'Hệ thống Giáo dục Horizon English',
        representativeName: 'Vũ Thị Mai Phương',
        position: 'Quản lý Học thuật',
        industry: 'Giáo dục & Đào tạo Ngoại ngữ',
        companySize: '50 – 150 nhân sự',
        website: 'https://horizonedu.vn',
        prove: '0316945120',
        address: '128 Điện Biên Phủ, Quận Bình Thạnh, TP. Hồ Chí Minh',
        companyInfo:
          'Tổ chức đào tạo tiếng Anh học thuật, IELTS và tiếng Anh thương mại trực tuyến với đội ngũ giảng viên và trợ giảng trẻ năng động.',
        interests: ['Trợ giảng IELTS', 'Biên phiên dịch', 'Giáo dục trực tuyến'],
        verificationStatus: 'pending'
      }
    ]

    const employerMap = new Map()
    for (const emp of employerSeeds) {
      const account = await Account.create({
        role: 'employer',
        authProvider: 'local',
        email: emp.email,
        phoneNumber: emp.phone,
        password: defaultPassword,
        profile: true,
        avatar: emp.avatar
      })
      const profile = await Employer.create({
        account: account._id,
        businessScale: emp.businessScale,
        companyName: emp.companyName,
        representativeName: emp.representativeName,
        position: emp.position,
        industry: emp.industry,
        companySize: emp.companySize,
        website: emp.website,
        prove: emp.prove,
        address: emp.address,
        companyInfo: emp.companyInfo,
        interests: emp.interests,
        verificationStatus: emp.verificationStatus,
        verifiedAt: emp.verifiedAt || null
      })
      employerMap.set(emp.email, { account, profile })
    }

    // 4. Seed Students + Online CVs
    const studentSeeds = [
      {
        email: 'student@jobiverse.vn',
        phone: '0912345101',
        avatar: makeMonogramSvg('MK', '#1d4ed8', '#0ea5e9'),
        mssv: '4551050101',
        name: 'Nguyễn Minh Khôi',
        university: 'Đại học Quy Nhơn',
        major: 'Công nghệ thông tin',
        spec: 'Kỹ thuật phần mềm',
        gender: 'Nam',
        address: 'TP. Quy Nhơn, Bình Định',
        desiredPosition: 'Thực tập sinh Frontend / Fullstack ReactJS',
        summary:
          'Sinh viên năm 4 ngành Kỹ thuật phần mềm với GPA 3.55/4.0. Thành thạo React, Tailwind CSS, Node.js và có kinh nghiệm xây dựng ứng dụng web thương mại.',
        skills: ['ReactJS', 'TypeScript', 'Tailwind CSS', 'Node.js', 'MongoDB', 'Git'],
        interests: ['Frontend', 'Fullstack', 'UI/UX']
      },
      {
        email: 'linh.tran@jobiverse.vn',
        phone: '0912345102',
        avatar: makeMonogramSvg('TL', '#db2777', '#f43f5e'),
        mssv: '4551050102',
        name: 'Trần Thảo Linh',
        university: 'Đại học Kinh tế TP. Hồ Chí Minh (UEH)',
        major: 'Quản trị kinh doanh',
        spec: 'Marketing Management',
        gender: 'Nữ',
        address: 'Quận 3, TP. Hồ Chí Minh',
        desiredPosition: 'Cộng tác viên Digital Marketing & Content',
        summary:
          'Sinh viên năm 3 chuyên ngành Marketing Management, từng điều hành fanpage CLB sinh viên đạt 35.000 lượt theo dõi và tổ chức sự kiện doanh nghiệp.',
        skills: ['Content Marketing', 'Canva', 'Figma', 'Facebook Ads', 'SEO cơ bản'],
        interests: ['Marketing', 'Content', 'Truyền thông']
      },
      {
        email: 'huy.le@jobiverse.vn',
        phone: '0912345103',
        avatar: makeMonogramSvg('GH', '#4f46e5', '#6366f1'),
        mssv: '4551050103',
        name: 'Lê Gia Huy',
        university: 'Đại học Bách Khoa Đà Nẵng',
        major: 'Công nghệ thông tin',
        spec: 'Trí tuệ nhân tạo',
        gender: 'Nam',
        address: 'Quận Liên Chiểu, Đà Nẵng',
        desiredPosition: 'Thực tập sinh AI / Machine Learning',
        summary:
          'Đam mê thị giác máy tính và xử lý ngôn ngữ tự nhiên. Đạt giải Nhì Olympic Tin học sinh viên cấp trường và hoàn thành 2 đề tài nghiên cứu ứng dụng PyTorch.',
        skills: ['Python', 'PyTorch', 'OpenCV', 'SQL', 'FastAPI', 'Docker'],
        interests: ['AI', 'Computer Vision', 'Data Science']
      },
      {
        email: 'anh.pham@jobiverse.vn',
        phone: '0912345104',
        avatar: makeMonogramSvg('QA', '#0d9488', '#14b8a6'),
        mssv: '4551050104',
        name: 'Phạm Quỳnh Anh',
        university: 'Đại học Ngoại thương Hà Nội',
        major: 'Tài chính – Ngân hàng',
        spec: 'Tài chính doanh nghiệp',
        gender: 'Nữ',
        address: 'Quận Đống Đa, Hà Nội',
        desiredPosition: 'Thực tập sinh Phân tích Tài chính & Dữ liệu',
        summary:
          'Sinh viên năm 4 GPA 3.7/4.0, có kỹ năng lập mô hình tài chính trên Excel, Power BI và phân tích báo cáo doanh nghiệp niêm yết.',
        skills: ['Excel nâng cao', 'Power BI', 'SQL cơ bản', 'Phân tích BCTC', 'Tiếng Anh IELTS 7.0'],
        interests: ['Tài chính', 'Data Analyst', 'Kế toán']
      },
      {
        email: 'nam.hoang@jobiverse.vn',
        phone: '0912345105',
        avatar: makeMonogramSvg('DN', '#b45309', '#f59e0b'),
        mssv: '4551050105',
        name: 'Hoàng Đức Nam',
        university: 'Đại học Quy Nhơn',
        major: 'Kỹ thuật điện – điện tử',
        spec: 'Điện tử viễn thông',
        gender: 'Nam',
        address: 'TP. Quy Nhơn, Bình Định',
        desiredPosition: 'Fresher Embedded & IoT Engineer',
        summary:
          'Có kinh nghiệm lập trình vi điều khiển STM32, ESP32, giao tiếp MQTT và thiết kế mạch PCB cho đồ án hệ thống giám sát nông nghiệp thông minh.',
        skills: ['C/C++', 'STM32', 'ESP32', 'MQTT', 'Linux Embedded', 'Altium Designer'],
        interests: ['IoT', 'Embedded', 'Phần cứng']
      },
      {
        email: 'vy.vo@jobiverse.vn',
        phone: '0912345106',
        avatar: makeMonogramSvg('KV', '#7e22ce', '#a855f7'),
        mssv: '4551050106',
        name: 'Võ Khánh Vy',
        university: 'Đại học Sư phạm TP. Hồ Chí Minh',
        major: 'Ngôn ngữ Anh',
        spec: 'Tiếng Anh thương mại',
        gender: 'Nữ',
        address: 'Quận 5, TP. Hồ Chí Minh',
        desiredPosition: 'Trợ giảng IELTS & Biên dịch viên',
        summary:
          'Đạt chứng chỉ IELTS 7.5 (Speaking 8.0), có 1 năm kinh nghiệm trợ giảng lớp tiếng Anh giao tiếp và biên dịch tài liệu chuyên ngành CNTT.',
        skills: ['IELTS 7.5', 'Giảng dạy trực tuyến', 'Biên dịch Anh–Việt', 'Microsoft Office'],
        interests: ['Giáo dục', 'Biên dịch', 'Tiếng Anh']
      }
    ]

    const studentMap = new Map()
    for (const st of studentSeeds) {
      const account = await Account.create({
        role: 'student',
        authProvider: 'local',
        email: st.email,
        phoneNumber: st.phone,
        password: defaultPassword,
        profile: true,
        avatar: st.avatar
      })

      const student = await Student.create({
        account: account._id,
        mssv: st.mssv,
        name: st.name,
        major: M(st.major),
        specialization: S(st.spec),
        interests: st.interests,
        university: st.university
      })

      const cv = await CV.create({
        student: student._id,
        title: `CV ${st.desiredPosition}`,
        name: st.name,
        birthday: new Date(2003, 4, 15),
        gender: st.gender,
        phone: st.phone,
        email: st.email,
        address: st.address,
        summary: st.summary,
        desiredPosition: st.desiredPosition,
        experiences: [
          {
            position: 'Thành viên dự án sinh viên',
            company: `CLB Học thuật ${st.university}`,
            start: new Date(2024, 8, 1),
            end: new Date(2025, 11, 1),
            description: `Tham gia triển khai dự án thực tế thuộc lĩnh vực ${st.spec}, phối hợp nhóm theo quy trình Agile và báo cáo tiến độ hàng tuần.`
          }
        ],
        educations: [
          {
            degree: `Cử nhân ${st.major}`,
            school: st.university,
            start: new Date(2022, 8, 1),
            end: new Date(2026, 5, 30)
          }
        ],
        languages: [{ language: 'Tiếng Anh', level: 'Khá / Giao tiếp công việc' }],
        skills: st.skills
      })

      student.defaultCV = { cv: cv._id, type: 'CV' }
      await student.save()

      studentMap.set(st.email, { account, student, cv })
    }

    // 5. Seed 14 Clean, Realistic Projects (Jobs)
    const projectSeeds = [
      {
        employerEmail: 'hr@fptsoftware.vn',
        title: 'Thực tập sinh Frontend ReactJS / TypeScript (Có trợ cấp)',
        workType: 'offline',
        salary: 6000000,
        expRequired: 0,
        hiringCount: 5,
        workingTime: 'Thứ 2 – Thứ 6 (Linh hoạt lịch thi)',
        education: 'Sinh viên năm 3–4 ngành CNTT',
        gpa: '3.0 / 4.0',
        deadline: daysFromNow(45),
        isFeatured: true,
        viewsCount: 248,
        location: { province: 'Bình Định', district: 'Thành phố Quy Nhơn', ward: 'Phường Ghềnh Ráng' },
        majors: ['Công nghệ thông tin'],
        specs: ['Kỹ thuật phần mềm', 'Hệ thống thông tin'],
        description:
          '<p>Tham gia phát triển giao diện hệ thống quản trị doanh nghiệp cho khách hàng Nhật Bản và Singapore cùng đội ngũ kỹ sư giàu kinh nghiệm tại FPT Software Quy Nhơn.</p><ul><li>Xây dựng component UI tối ưu hiệu suất với React 19, TypeScript và Tailwind CSS.</li><li>Tích hợp RESTful API, tối ưu Core Web Vitals và trải nghiệm responsive đa thiết bị.</li><li>Tham gia code review và quy trình Scrum hàng ngày cùng Mentor 1-1.</li></ul>',
        content:
          '<ul><li>Sinh viên năm 3–4 hoặc mới tốt nghiệp chuyên ngành Công nghệ thông tin, Kỹ thuật phần mềm.</li><li>Nắm vững HTML5, CSS3, JavaScript ES6+ và có sản phẩm cá nhân bằng ReactJS.</li><li><strong>Quyền lợi:</strong> Trợ cấp 6 triệu/tháng, xe đưa đón nội thành, cơ hội ký hợp đồng nhân viên chính thức sau 3 tháng.</li></ul>'
      },
      {
        employerEmail: 'careers@vngcloud.vn',
        title: 'Cộng tác viên Backend Node.js & MongoDB (Remote 100%)',
        workType: 'online',
        salary: 10000000,
        expRequired: 1,
        hiringCount: 3,
        workingTime: 'Part-time 25–30h/tuần (Làm việc từ xa)',
        education: 'Sinh viên năm cuối hoặc đã tốt nghiệp',
        gpa: '2.8 / 4.0',
        deadline: daysFromNow(40),
        isFeatured: true,
        viewsCount: 312,
        location: { province: 'Hồ Chí Minh', district: 'Quận 7', ward: 'Phường Tân Thuận Đông' },
        majors: ['Công nghệ thông tin'],
        specs: ['Kỹ thuật phần mềm', 'Hệ thống thông tin'],
        description:
          '<p>Cộng tác phát triển các dịch vụ microservice phục vụ cổng khách hàng doanh nghiệp của VNG Digital Business.</p><ul><li>Thiết kế API chuẩn REST, tối ưu truy vấn MongoDB và bộ nhớ đệm Redis.</li><li>Viết unit test, tài liệu OpenAPI và đảm bảo bảo mật phân quyền JWT.</li></ul>',
        content:
          '<ul><li>Có ít nhất 6 tháng – 1 năm kinh nghiệm thực tế hoặc dự án lớn với Node.js / Express.</li><li>Hiểu về thiết kế cơ sở dữ liệu, Git workflow và xử lý bất đồng bộ.</li><li><strong>Quyền lợi:</strong> Thu nhập 10 triệu/tháng theo năng lực, cấp tài khoản Cloud sandbox thực hành miễn phí.</li></ul>'
      },
      {
        employerEmail: 'hr@fptsoftware.vn',
        title: 'Thực tập sinh Trí tuệ nhân tạo & Computer Vision',
        workType: 'offline',
        salary: 7500000,
        expRequired: 0,
        hiringCount: 4,
        workingTime: 'Toàn thời gian / Tối thiểu 4 ngày/tuần',
        education: 'Đại học (CNTT / Toán ứng dụng)',
        gpa: '3.2 / 4.0',
        deadline: daysFromNow(50),
        isFeatured: true,
        viewsCount: 195,
        location: { province: 'Bình Định', district: 'Thành phố Quy Nhơn', ward: 'Phường Ghềnh Ráng' },
        majors: ['Công nghệ thông tin', 'Toán học'],
        specs: ['Trí tuệ nhân tạo', 'Toán ứng dụng'],
        description:
          '<p>Nghiên cứu và huấn luyện mô hình nhận diện hình ảnh, OCR và phân tích video thời gian thực trên cụm GPU tại Trung tâm AI Quy Nhơn.</p><ul><li>Tiền xử lý tập dữ liệu, huấn luyện và đánh giá mô hình bằng PyTorch.</li><li>Đóng gói mô hình qua FastAPI / ONNX Runtime để triển khai thực tế.</li></ul>',
        content:
          '<ul><li>Thành thạo Python, có nền tảng xác suất thống kê và Machine Learning cơ bản.</li><li>Ưu tiên ứng viên có bài báo khoa học sinh viên hoặc dự án trên GitHub/Kaggle.</li><li><strong>Quyền lợi:</strong> Trợ cấp 7,5 triệu/tháng, sử dụng hạ tầng GPU doanh nghiệp, cấp chứng nhận thực tập.</li></ul>'
      },
      {
        employerEmail: 'jobs@sunshinecreative.vn',
        title: 'Thiết kế UI/UX Sản phẩm Web & Mobile App (Part-time)',
        workType: 'online',
        salary: 8000000,
        expRequired: 1,
        hiringCount: 2,
        workingTime: 'Linh hoạt theo tiến độ dự án (Online)',
        education: 'Không yêu cầu bằng cấp, ưu tiên Portfolio tốt',
        gpa: '',
        deadline: daysFromNow(35),
        isFeatured: true,
        viewsCount: 210,
        location: { province: 'Đà Nẵng', district: 'Quận Hải Châu', ward: 'Phường Nam Dương' },
        majors: ['Công nghệ thông tin', 'Quản trị kinh doanh'],
        specs: ['Hệ thống thông tin', 'Marketing Management'],
        description:
          '<p>Phối hợp cùng Product Manager và đội lập trình để thiết kế giao diện trực quan cho ứng dụng đặt lịch và nền tảng học trực tuyến.</p><ul><li>Xây dựng wireframe, user flow, design system và prototype tương tác trên Figma.</li><li>Tham gia kiểm tra tính khả dụng (usability testing) cùng người dùng thật.</li></ul>',
        content:
          '<ul><li>Thành thạo Figma (Auto Layout, Variants, Variables), có tư duy thẩm mỹ hiện đại.</li><li>Có ít nhất 2 dự án UI/UX hoàn chỉnh trong Portfolio (Behance/Dribbble/Figma).</li><li><strong>Quyền lợi:</strong> 8 triệu/tháng + thưởng hoàn thành sprint, linh hoạt làm việc từ xa.</li></ul>'
      },
      {
        employerEmail: 'hr@misa.vn',
        title: 'Thực tập sinh Phân tích Dữ liệu Kinh doanh (Data Analyst)',
        workType: 'offline',
        salary: 6500000,
        expRequired: 0,
        hiringCount: 3,
        workingTime: 'Thứ 2 – Thứ 6 (Hỗ trợ nghỉ lịch học)',
        education: 'Sinh viên năm 3–4 Kinh tế / Toán / CNTT',
        gpa: '3.0 / 4.0',
        deadline: daysFromNow(42),
        isFeatured: true,
        viewsCount: 184,
        location: { province: 'Hà Nội', district: 'Quận Cầu Giấy', ward: 'Phường Dịch Vọng Hậu' },
        majors: ['Toán học', 'Kinh tế', 'Công nghệ thông tin'],
        specs: ['Toán ứng dụng', 'Kinh tế học', 'Hệ thống thông tin'],
        description:
          '<p>Thu thập, làm sạch dữ liệu khách hàng và xây dựng báo cáo trực quan hỗ trợ ra quyết định tăng trưởng sản phẩm tại MISA.</p><ul><li>Viết truy vấn SQL tổng hợp số liệu hành vi người dùng hàng tuần.</li><li>Thiết kế dashboard KPI trên Power BI / Looker Studio cho ban giám đốc.</li></ul>',
        content:
          '<ul><li>Sử dụng tốt SQL và Excel, biết Power BI hoặc Python (Pandas) là điểm cộng lớn.</li><li>Tư duy logic, cẩn thận với số liệu và có khả năng trình bày mạch lạc.</li><li><strong>Quyền lợi:</strong> Trợ cấp 6,5 triệu/tháng, phụ cấp ăn trưa, đào tạo bài bản cùng Senior DA.</li></ul>'
      },
      {
        employerEmail: 'tuyendung@tma.vn',
        title: 'Kỹ sư Phần mềm Nhúng & IoT (Fresher / Thực tập sinh)',
        workType: 'offline',
        salary: 12000000,
        expRequired: 0,
        hiringCount: 4,
        workingTime: 'Toàn thời gian (Thứ 2 – Thứ 6)',
        education: 'Đại học Điện – Điện tử / CNTT',
        gpa: '2.8 / 4.0',
        deadline: daysFromNow(60),
        isFeatured: false,
        viewsCount: 132,
        location: { province: 'Bình Định', district: 'Thành phố Quy Nhơn', ward: 'Phường Ghềnh Ráng' },
        majors: ['Kỹ thuật điện – điện tử', 'Công nghệ thông tin'],
        specs: ['Điện tử viễn thông', 'Điện – điện tử', 'Mạng máy tính'],
        description:
          '<p>Phát triển firmware cho thiết bị cảm biến thông minh và gateway kết nối nền tảng quản lý năng lượng.</p><ul><li>Lập trình C/C++ trên vi điều khiển ARM Cortex-M, ESP32 và Linux nhúng.</li><li>Tích hợp giao thức MQTT, BLE, Modbus và kiểm thử độ ổn định thiết bị.</li></ul>',
        content:
          '<ul><li>Nắm vững lập trình C/C++, đọc hiểu datasheet phần cứng cơ bản.</li><li>Đọc hiểu tài liệu kỹ thuật tiếng Anh tốt.</li><li><strong>Quyền lợi:</strong> Lương khởi điểm lên đến 12 triệu/tháng, bảo hiểm đầy đủ, ký túc xá hỗ trợ.</li></ul>'
      },
      {
        employerEmail: 'jobs@sunshinecreative.vn',
        title: 'Cộng tác viên Content Marketing & Quản trị Social Media',
        workType: 'online',
        salary: 4500000,
        expRequired: 0,
        hiringCount: 3,
        workingTime: 'Part-time 15–20h/tuần (Online)',
        education: 'Sinh viên các khối ngành Kinh tế / Báo chí / Marketing',
        gpa: '',
        deadline: daysFromNow(30),
        isFeatured: false,
        viewsCount: 176,
        location: { province: 'Đà Nẵng', district: 'Quận Hải Châu', ward: 'Phường Nam Dương' },
        majors: ['Quản trị kinh doanh', 'Kinh tế'],
        specs: ['Marketing Management', 'Quản trị doanh nghiệp'],
        description:
          '<p>Lên kế hoạch nội dung, viết bài truyền thông Facebook/TikTok/Blog và phối hợp cùng designer sản xuất ấn phẩm cho khách hàng F&B và giáo dục.</p>',
        content:
          '<ul><li>Khả năng viết tiếng Việt mạch lạc, sáng tạo, bắt kịp xu hướng mạng xã hội.</li><li>Biết sử dụng cơ bản Canva hoặc CapCut là lợi thế.</li><li><strong>Quyền lợi:</strong> 4,5 triệu/tháng + thưởng KPI tương tác, làm việc hoàn toàn linh hoạt theo lịch học.</li></ul>'
      },
      {
        employerEmail: 'hr@misa.vn',
        title: 'Thực tập sinh Kế toán Doanh nghiệp & Tư vấn Hóa đơn điện tử',
        workType: 'offline',
        salary: 5000000,
        expRequired: 0,
        hiringCount: 4,
        workingTime: 'Thứ 2 – Thứ 6 (Sáng hoặc chiều)',
        education: 'Sinh viên năm 3–4 Kế toán / Kiểm toán',
        gpa: '2.8 / 4.0',
        deadline: daysFromNow(38),
        isFeatured: false,
        viewsCount: 141,
        location: { province: 'Hà Nội', district: 'Quận Cầu Giấy', ward: 'Phường Dịch Vọng Hậu' },
        majors: ['Kế toán'],
        specs: ['Kế toán doanh nghiệp', 'Kiểm toán'],
        description:
          '<p>Hỗ trợ kiểm tra chứng từ, hạch toán nghiệp vụ trên phần mềm MISA AMIS và hướng dẫn doanh nghiệp mới sử dụng hóa đơn điện tử đúng quy định.</p>',
        content:
          '<ul><li>Nắm chắc nguyên lý kế toán, chuẩn mực kế toán doanh nghiệp Việt Nam.</li><li>Giao tiếp lịch sự, tỉ mỉ, có laptop cá nhân.</li><li><strong>Quyền lợi:</strong> Trợ cấp 5 triệu/tháng, xác nhận báo cáo thực tập tốt nghiệp, ưu tiên tuyển dụng chính thức.</li></ul>'
      },
      {
        employerEmail: 'contact@horizonedu.vn',
        title: 'Trợ giảng Tiếng Anh Giao tiếp & IELTS Online (Ca tối)',
        workType: 'online',
        salary: 5500000,
        expRequired: 0,
        hiringCount: 5,
        workingTime: '18:30 – 21:30 (3–5 buổi/tuần, Online)',
        education: 'Sinh viên Ngôn ngữ Anh hoặc IELTS từ 6.5+',
        gpa: '',
        deadline: daysFromNow(45),
        isFeatured: false,
        viewsCount: 163,
        location: { province: 'Hồ Chí Minh', district: 'Quận Bình Thạnh', ward: 'Phường 15' },
        majors: ['Ngôn ngữ Anh', 'Sư phạm Tiểu học'],
        specs: ['Giáo dục tiếng Anh', 'Tiếng Anh thương mại'],
        description:
          '<p>Đồng hành cùng giáo viên chính trong lớp học trực tuyến qua Zoom: kèm luyện phát âm nhóm nhỏ, chấm bài tập về nhà và theo dõi tiến bộ học viên.</p>',
        content:
          '<ul><li>Phát âm chuẩn, có chứng chỉ IELTS từ 6.5 trở lên (hoặc sinh viên năm 3–4 Ngôn ngữ Anh).</li><li>Nhiệt tình, kiên nhẫn và có đường truyền internet ổn định.</li><li><strong>Quyền lợi:</strong> 120.000đ – 160.000đ/buổi (~5,5 triệu/tháng), lộ trình đào tạo lên giảng viên chính.</li></ul>'
      },
      {
        employerEmail: 'tuyendung@tma.vn',
        title: 'Thực tập sinh Kiểm thử Phần mềm (QA / Tester Automation)',
        workType: 'offline',
        salary: 7000000,
        expRequired: 0,
        hiringCount: 4,
        workingTime: 'Toàn thời gian (Thứ 2 – Thứ 6)',
        education: 'Sinh viên năm cuối CNTT',
        gpa: '2.8 / 4.0',
        deadline: daysFromNow(55),
        isFeatured: false,
        viewsCount: 118,
        location: { province: 'Bình Định', district: 'Thành phố Quy Nhơn', ward: 'Phường Ghềnh Ráng' },
        majors: ['Công nghệ thông tin'],
        specs: ['Kỹ thuật phần mềm', 'Hệ thống thông tin'],
        description:
          '<p>Phân tích tài liệu đặc tả, thiết kế test case và xây dựng kịch bản kiểm thử tự động bằng Playwright / Selenium cho hệ thống web và API.</p>',
        content:
          '<ul><li>Hiểu quy trình phát triển phần mềm, có tư duy tìm lỗi cẩn thận và biết cơ bản JavaScript hoặc Python.</li><li><strong>Quyền lợi:</strong> Trợ cấp 7 triệu/tháng, đào tạo chứng chỉ ISTQB Foundation.</li></ul>'
      },
      {
        employerEmail: 'hr@misa.vn',
        title: 'Thực tập sinh Tài chính Doanh nghiệp & Phân tích Đầu tư',
        workType: 'offline',
        salary: 6000000,
        expRequired: 0,
        hiringCount: 2,
        workingTime: 'Thứ 2 – Thứ 6 (Tối thiểu 3,5 ngày/tuần)',
        education: 'Sinh viên năm 3–4 Tài chính – Ngân hàng',
        gpa: '3.2 / 4.0',
        deadline: daysFromNow(40),
        isFeatured: false,
        viewsCount: 129,
        location: { province: 'Hà Nội', district: 'Quận Cầu Giấy', ward: 'Phường Dịch Vọng Hậu' },
        majors: ['Tài chính – Ngân hàng', 'Kinh tế'],
        specs: ['Tài chính doanh nghiệp', 'Ngân hàng – tín dụng'],
        description:
          '<p>Hỗ trợ lập kế hoạch dòng tiền, phân tích hiệu quả chi phí các sản phẩm SaaS và tổng hợp báo cáo tài chính định kỳ.</p>',
        content:
          '<ul><li>Đọc hiểu báo cáo tài chính, sử dụng thành thạo Excel (Pivot Table, mô hình tài chính).</li><li><strong>Quyền lợi:</strong> Trợ cấp 6 triệu/tháng, làm việc trực tiếp cùng đội ngũ Kế toán trưởng & FP&A.</li></ul>'
      },
      {
        employerEmail: 'careers@vngcloud.vn',
        title: 'Lập trình viên Mobile Flutter (Dự án Cộng tác 4 tháng)',
        workType: 'online',
        salary: 14000000,
        expRequired: 1,
        hiringCount: 2,
        workingTime: 'Linh hoạt / Họp tiến độ 2 buổi/tuần (Online)',
        education: 'Không giới hạn, ưu tiên kinh nghiệm thực tế',
        gpa: '',
        deadline: daysFromNow(32),
        isFeatured: false,
        viewsCount: 204,
        location: { province: 'Hồ Chí Minh', district: 'Quận 7', ward: 'Phường Tân Thuận Đông' },
        majors: ['Công nghệ thông tin'],
        specs: ['Kỹ thuật phần mềm'],
        description:
          '<p>Phát triển ứng dụng mobile đa nền tảng iOS & Android phục vụ quản trị dịch vụ khách hàng doanh nghiệp bằng Flutter.</p><ul><li>Tích hợp push notification, xác thực sinh trắc học và biểu đồ theo dõi thời gian thực.</li></ul>',
        content:
          '<ul><li>Thành thạo Dart & Flutter, quản lý state với Riverpod hoặc Bloc.</li><li>Có ứng dụng demo hoặc đã từng phát hành lên App Store / Google Play là điểm cộng lớn.</li><li><strong>Quyền lợi:</strong> 14 triệu/tháng + thưởng bàn giao đúng hạn.</li></ul>'
      },
      {
        employerEmail: 'contact@horizonedu.vn',
        title: 'Cộng tác viên Biên dịch Tài liệu Công nghệ Anh – Việt',
        workType: 'online',
        salary: 4000000,
        expRequired: 0,
        hiringCount: 4,
        workingTime: 'Làm việc từ xa theo khối lượng bài',
        education: 'Sinh viên Ngôn ngữ Anh hoặc CNTT giỏi tiếng Anh',
        gpa: '',
        deadline: daysFromNow(28),
        isFeatured: false,
        viewsCount: 98,
        location: { province: 'Cần Thơ', district: 'Quận Ninh Kiều', ward: 'Phường Xuân Khánh' },
        majors: ['Ngôn ngữ Anh', 'Công nghệ thông tin'],
        specs: ['Tiếng Anh thương mại'],
        description:
          '<p>Biên dịch và hiệu đính tài liệu học thuật, bài viết blog công nghệ và giáo trình kỹ năng nghề nghiệp từ tiếng Anh sang tiếng Việt tự nhiên, chính xác thuật ngữ.</p>',
        content:
          '<ul><li>Đọc hiểu tiếng Anh xuất sắc (tương đương IELTS Reading 7.0+ hoặc TOEIC 800+).</li><li><strong>Quyền lợi:</strong> Thanh toán theo bài viết (trung bình 4 triệu/tháng), không gò bó giờ giấc.</li></ul>'
      },
      {
        employerEmail: 'careers@vngcloud.vn',
        title: 'Thực tập sinh Quản trị Vận hành & Chuỗi cung ứng (Operations)',
        workType: 'offline',
        salary: 5500000,
        expRequired: 0,
        hiringCount: 2,
        workingTime: 'Thứ 2 – Thứ 6 (Hỗ trợ 1 buổi nghỉ/tuần)',
        education: 'Sinh viên năm 3–4 Quản trị kinh doanh / Logistics',
        gpa: '2.8 / 4.0',
        deadline: daysFromNow(48),
        isFeatured: false,
        viewsCount: 110,
        location: { province: 'Hồ Chí Minh', district: 'Quận 7', ward: 'Phường Tân Thuận Đông' },
        majors: ['Quản trị kinh doanh', 'Kinh tế'],
        specs: ['Logistics & Supply Chain', 'Quản trị doanh nghiệp'],
        description:
          '<p>Hỗ trợ điều phối mua sắm trang thiết bị hạ tầng trung tâm dữ liệu, theo dõi tiến độ nhà cung cấp và tối ưu quy trình vận hành nội bộ.</p>',
        content:
          '<ul><li>Kỹ năng tổ chức công việc tốt, thành thạo bảng tính Excel/Google Sheets.</li><li><strong>Quyền lợi:</strong> Trợ cấp 5,5 triệu/tháng, môi trường tập đoàn công nghệ năng động.</li></ul>'
      }
    ]

    const createdProjects = []
    for (const p of projectSeeds) {
      const emp = employerMap.get(p.employerEmail)
      const doc = await Project.create({
        account: emp.account._id,
        title: p.title,
        description: p.description,
        content: p.content,
        location: p.location,
        major: p.majors.map(M).filter(Boolean),
        specialization: p.specs.map(S).filter(Boolean),
        workingTime: p.workingTime,
        status: 'open',
        approvalStatus: 'approved',
        isFeatured: p.isFeatured,
        education: p.education,
        gpa: p.gpa,
        viewsCount: p.viewsCount,
        salary: p.salary,
        expRequired: p.expRequired,
        deadline: p.deadline,
        hiringCount: p.hiringCount,
        workType: p.workType
      })
      createdProjects.push(doc)
    }

    // 6. Seed Realistic Application Pipeline States on Select Projects
    const stKhoi = studentMap.get('student@jobiverse.vn')
    const stLinh = studentMap.get('linh.tran@jobiverse.vn')
    const stHuy = studentMap.get('huy.le@jobiverse.vn')
    const stAnh = studentMap.get('anh.pham@jobiverse.vn')
    const stNam = studentMap.get('nam.hoang@jobiverse.vn')
    const stVy = studentMap.get('vy.vo@jobiverse.vn')

    // Job 0 (FPT Frontend): Khôi interviewing, Huy pending
    createdProjects[0].applicants.push(
      {
        student: stKhoi.student._id,
        cv: stKhoi.cv._id,
        cvType: 'CV',
        coverLetter: 'Em là sinh viên năm 4 ĐH Quy Nhơn, đã hoàn thành 3 dự án ReactJS + Tailwind và rất mong được thực tập tại FPT Software Quy Nhơn.',
        status: 'interviewing',
        interviewDate: daysFromNow(4),
        interviewLocation: 'Phòng họp Tầng 3, FPT Software Quy Nhơn (hoặc Microsoft Teams)',
        employerNote: 'Hồ sơ và dự án GitHub tốt. Chuẩn bị phần demo dự án React trong 10 phút.'
      },
      {
        student: stHuy.student._id,
        cv: stHuy.cv._id,
        cvType: 'CV',
        coverLetter: 'Em muốn mở rộng kỹ năng phát triển giao diện web cho các ứng dụng AI.',
        status: 'pending'
      }
    )
    await createdProjects[0].save()

    // Job 1 (VNG Backend): Khôi accepted
    createdProjects[1].applicants.push({
      student: stKhoi.student._id,
      cv: stKhoi.cv._id,
      cvType: 'CV',
      coverLetter: 'Em đã có kinh nghiệm xây dựng API Express + MongoDB và có thể làm việc online 25h/tuần.',
      status: 'accepted',
      employerNote: 'Chào mừng bạn gia nhập nhóm Backend! HR sẽ gửi hợp đồng cộng tác qua email.'
    })
    await createdProjects[1].save()

    // Job 2 (FPT AI): Huy reviewing, Khôi invited
    createdProjects[2].applicants.push(
      {
        student: stHuy.student._id,
        cv: stHuy.cv._id,
        cvType: 'CV',
        coverLetter: 'Em học chuyên ngành Trí tuệ nhân tạo tại ĐH Bách Khoa Đà Nẵng, thành thạo PyTorch và OpenCV.',
        status: 'reviewing'
      },
      {
        student: stKhoi.student._id,
        cv: stKhoi.cv._id,
        cvType: 'CV',
        coverLetter: '',
        status: 'invited'
      }
    )
    await createdProjects[2].save()

    // Job 4 (MISA Data Analyst): Quỳnh Anh interviewing
    createdProjects[4].applicants.push({
      student: stAnh.student._id,
      cv: stAnh.cv._id,
      cvType: 'CV',
      coverLetter: 'Em thành thạo Excel, Power BI và SQL cơ bản, rất yêu thích công việc phân tích dữ liệu tại MISA.',
      status: 'interviewing',
      interviewDate: daysFromNow(6),
      interviewLocation: 'Tòa nhà Technosoft, Duy Tân, Cầu Giấy, Hà Nội',
      employerNote: 'Vui lòng mang theo laptop cá nhân để trao đổi bài tập ngắn về SQL.'
    })
    await createdProjects[4].save()

    // Job 5 (TMA Embedded): Đức Nam pending
    createdProjects[5].applicants.push({
      student: stNam.student._id,
      cv: stNam.cv._id,
      cvType: 'CV',
      coverLetter: 'Em đã thực hiện đồ án IoT dùng ESP32 và STM32, mong được ứng tuyển vị trí Fresher tại TMA.',
      status: 'pending'
    })
    await createdProjects[5].save()

    // Job 6 (Sunshine Marketing): Thảo Linh accepted
    createdProjects[6].applicants.push({
      student: stLinh.student._id,
      cv: stLinh.cv._id,
      cvType: 'CV',
      coverLetter: 'Em có kinh nghiệm quản lý fanpage CLB 35.000 followers và viết nội dung đa kênh.',
      status: 'accepted',
      employerNote: 'Portfolio bài viết rất sáng tạo, hẹn bạn buổi onboarding trực tuyến thứ 2 tuần tới.'
    })
    await createdProjects[6].save()

    // Job 8 (Horizon IELTS): Khánh Vy reviewing
    createdProjects[8].applicants.push({
      student: stVy.student._id,
      cv: stVy.cv._id,
      cvType: 'CV',
      coverLetter: 'Em đạt IELTS 7.5 và đã có 1 năm kinh nghiệm trợ giảng tiếng Anh trực tuyến.',
      status: 'reviewing'
    })
    await createdProjects[8].save()

    // 7. Seed Favorites
    await Favorite.insertMany([
      { account: stKhoi.account._id, project: createdProjects[0]._id },
      { account: stKhoi.account._id, project: createdProjects[3]._id },
      { account: stKhoi.account._id, project: createdProjects[11]._id },
      { account: stLinh.account._id, project: createdProjects[3]._id },
      { account: stHuy.account._id, project: createdProjects[2]._id },
      { account: stAnh.account._id, project: createdProjects[4]._id }
    ])

    // 8. Seed Notifications
    await Notification.insertMany([
      {
        account: stKhoi.account._id,
        type: 'application',
        content: 'FPT Software Quy Nhơn đã mời bạn phỏng vấn cho vị trí "Thực tập sinh Frontend ReactJS / TypeScript".',
        link: '/applied-jobs',
        isRead: false
      },
      {
        account: stKhoi.account._id,
        type: 'invitation',
        content: 'Bạn nhận được lời mời tham gia dự án "Thực tập sinh Trí tuệ nhân tạo & Computer Vision" từ FPT Software Quy Nhơn.',
        link: '/job-invites',
        isRead: false
      },
      {
        account: stKhoi.account._id,
        type: 'application',
        content: 'Chúc mừng! VNG Digital Business đã chấp nhận hồ sơ của bạn cho vị trí Cộng tác viên Backend Node.js.',
        link: '/applied-jobs',
        isRead: true
      },
      {
        account: employerMap.get('hr@fptsoftware.vn').account._id,
        type: 'application',
        content: 'Có 2 ứng viên mới nộp hồ sơ vào tin "Thực tập sinh Frontend ReactJS / TypeScript".',
        link: `/job-detail/${createdProjects[0]._id}`,
        isRead: false
      },
      {
        account: adminAccount._id,
        type: 'system',
        content: 'Hiện có 2 doanh nghiệp mới đăng ký đang chờ xác minh hồ sơ pháp lý.',
        link: '/admin/employers',
        isRead: false
      }
    ])

    // 9. Seed Contact Messages, Newsletter & 1 Sample Report for Admin Dashboard
    await ContactMessage.insertMany([
      {
        fullName: 'Đỗ Hoàng Phúc',
        email: 'jobs@sunshinecreative.vn',
        subject: 'Yêu cầu hỗ trợ xác minh tài khoản doanh nghiệp',
        message: 'Chào đội ngũ Jobiverse, công ty Sunshine Creative Agency đã cập nhật mã số thuế và hồ sơ giới thiệu. Nhờ quản trị viên kiểm duyệt giúp chúng tôi để sớm gắn huy hiệu xác minh.',
        status: 'new'
      },
      {
        fullName: 'Nguyễn Minh Khôi',
        email: 'student@jobiverse.vn',
        subject: 'Góp ý tính năng tải CV định dạng PDF',
        message: 'Trình tạo CV trực tuyến dùng rất mượt, hy vọng hệ thống sớm bổ sung thêm mẫu CV 2 cột cho khối ngành kỹ thuật.',
        status: 'replied',
        adminReply: 'Cảm ơn Khôi đã góp ý! Đội ngũ kỹ thuật đã ghi nhận và sẽ đưa mẫu CV mới vào đợt cập nhật tiếp theo.',
        repliedAt: daysFromNow(-2)
      }
    ])

    await Newsletter.insertMany([
      { email: 'student@jobiverse.vn', active: true },
      { email: 'linh.tran@jobiverse.vn', active: true },
      { email: 'huy.le@jobiverse.vn', active: true }
    ])

    await Report.create({
      reporter: stVy.account._id,
      project: createdProjects[12]._id,
      reason: 'misleading',
      details: 'Nhờ quản trị viên kiểm tra bổ sung rõ đơn giá tính theo từ hay theo bài viết trong mô tả.',
      status: 'pending'
    })

    console.log('✅ Đã seed dữ liệu mới chuẩn sạch thành công:')
    console.log(`   - Ngành học: ${majorMap.size} | Chuyên ngành: ${specMap.size}`)
    console.log(`   - Tài khoản: ${1 + employerSeeds.length + studentSeeds.length} (1 Admin, ${employerSeeds.length} Doanh nghiệp, ${studentSeeds.length} Sinh viên)`)
    console.log(`   - Tin tuyển dụng: ${createdProjects.length} (5 nổi bật, 100% hạn nộp còn hiệu lực)`)
    console.log('   - Tài khoản test (mật khẩu chung: 123456):')
    console.log('     • Admin:      admin@jobiverse.vn')
    console.log('     • Sinh viên:  student@jobiverse.vn')
    console.log('     • Doanh nghiệp: hr@fptsoftware.vn')
  } finally {
    await mongoose.connection.close()
  }
}

seedAll().catch((err) => {
  console.error('❌ Lỗi khi seed dữ liệu:', err)
  process.exit(1)
})
