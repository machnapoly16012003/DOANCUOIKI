type Translations = {
  [key: string]: string | Translations;
};

export const vi: Translations = {
  nav: {
    fields: "Danh sách Sân",
    dashboard: "Bảng điều khiển",
    manageFields: "Quản lý sân",
    allBookings: "Tất cả đặt sân",
    myBookings: "Lịch sử đặt sân",
    hi: "Chào",
    logout: "Đăng xuất",
    login: "Đăng nhập",
    signup: "Đăng ký"
  },
  auth: {
    welcome: "Chào mừng trở lại",
    createAccount: "Tạo tài khoản",
    email: "Địa chỉ Email",
    password: "Mật khẩu",
    fullname: "Họ và tên",
    loginBtn: "Đăng nhập",
    loggingIn: "Đang đăng nhập...",
    signupBtn: "Đăng ký",
    signingUp: "Đang đăng ký...",
    noAccount: "Chưa có tài khoản?",
    haveAccount: "Đã có tài khoản?",
    demoAccount: "Tài khoản dùng thử:"
  },
  home: {
    title: "Tìm Kiếm Sân Bóng Lý Tưởng",
    subtitle: "Đặt sân bóng đá cao cấp dễ dàng và nhanh chóng",
    availableFields: "Sân hiện có",
    perHour: "/giờ",
    viewDetails: "Xem chi tiết",
    noFields: "Hiện tại không có sân nào."
  },
  fieldDetail: {
    back: "Quay lại",
    about: "Thông tin",
    bookingDetails: "Chi tiết đặt sân",
    location: "Vị trí",
    pricePerHour: "Giá mỗi giờ",
    bookPitch: "Đặt Sân Này"
  },
  booking: {
    book: "Đặt sân",
    fillDetails: "Điền thông tin bên dưới để đặt khung giờ của bạn.",
    date: "Ngày đặt",
    startTime: "Giờ bắt đầu",
    duration: "Thời lượng (Giờ)",
    hr1: "1 Giờ",
    hr15: "1.5 Giờ",
    hr2: "2 Giờ",
    hr3: "3 Giờ",
    rate: "Đơn giá:",
    totalAmount: "Tổng tiền:",
    proceedPayment: "Chuyển tới Thanh toán",
    processing: "Đang xử lý...",
    cancel: "Hủy bỏ"
  },
  payment: {
    simulate: "Thanh Toán Giả Lập",
    subtitle: "Đây là cổng thanh toán mô phỏng. Ở ứng dụng thật sẽ chuyển sang VNPay, Momo...",
    reference: "Mã hóa đơn:",
    instruction: "Bấm nút bên dưới đây giả lập giao dịch thành công.",
    payNow: "Thanh toán ngay",
    processing: "Đang thanh toán...",
    payLater: "Thanh toán sau"
  },
  bookingHistory: {
    title: "Lịch sử đặt sân của tôi",
    noBookings: "Bạn chưa có đơn đặt sân nào.",
    bookNow: "Đặt sân ngay",
    payNow: "Thanh toán"
  },
  adminDashboard: {
    title: "Bảng điều khiển Admin",
    subtitle: "Quản lý sân bóng và xem danh sách đặt sân.",
    manageFields: "Quản lý Sân",
    manageFieldsDesc: "Thêm, sửa, xóa các sân bóng khỏi hệ thống.",
    allBookings: "Tất cả đặt sân",
    allBookingsDesc: "Xem và quản lý tất cả phiếu đặt sân."
  },
  manageFields: {
    title: "Quản lý Sân bóng",
    addBtn: "+ Thêm sân mới",
    edit: "Sửa",
    delete: "Xóa",
    noFields: "Chưa có sân nào được thêm.",
    modalEdit: "Sửa thông tin sân",
    modalAdd: "Thêm sân mới",
    fieldName: "Tên sân",
    location: "Vị trí",
    price: "Giá mỗi giờ ($)",
    image: "Hình ảnh sân",
    imageSelected: "Đã chọn ảnh",
    description: "Mô tả",
    cancel: "Hủy",
    save: "Lưu thông tin",
    saving: "Đang lưu..."
  },
  viewBookings: {
    title: "Tất cả đặt sân",
    noBookings: "Không có phiếu đặt sân nào trong hệ thống.",
    colId: "Mã phiếu",
    colField: "Sân bóng",
    colUserId: "Mã người dùng",
    colDate: "Ngày & Giờ",
    colAmount: "Tổng tiền",
    colStatus: "Trạng thái"
  }
};

export const en: Translations = {
  nav: {
    fields: "Fields",
    dashboard: "Dashboard",
    manageFields: "Manage Fields",
    allBookings: "All Bookings",
    myBookings: "My Bookings",
    hi: "Hi",
    logout: "Logout",
    login: "Login",
    signup: "Sign Up"
  },
  auth: {
    welcome: "Welcome Back",
    createAccount: "Create an Account",
    email: "Email Address",
    password: "Password",
    fullname: "Full Name",
    loginBtn: "Login",
    loggingIn: "Logging in...",
    signupBtn: "Sign Up",
    signingUp: "Signing up...",
    noAccount: "Don't have an account?",
    haveAccount: "Already have an account?",
    demoAccount: "Demo Accounts:"
  },
  home: {
    title: "Find Your Perfect Pitch",
    subtitle: "Book premium football fields easily and quickly",
    availableFields: "Available Fields",
    perHour: "/h",
    viewDetails: "View Details",
    noFields: "No fields currently available."
  },
  fieldDetail: {
    back: "Back",
    about: "About",
    bookingDetails: "Booking Details",
    location: "Location",
    pricePerHour: "Price per hour",
    bookPitch: "Book This Pitch"
  },
  booking: {
    book: "Book",
    fillDetails: "Fill in the details below to reserve your slot.",
    date: "Date",
    startTime: "Start Time",
    duration: "Duration (Hours)",
    hr1: "1 Hour",
    hr15: "1.5 Hours",
    hr2: "2 Hours",
    hr3: "3 Hours",
    rate: "Rate:",
    totalAmount: "Total Amount:",
    proceedPayment: "Proceed to Payment",
    processing: "Processing...",
    cancel: "Cancel"
  },
  payment: {
    simulate: "Simulate Payment",
    subtitle: "This is a simulated payment gateway. In a real application, you would be redirected to Stripe, PayPal, or VNPay.",
    reference: "Booking Reference:",
    instruction: "Click the button below to simulate a successful payment transaction.",
    payNow: "Pay Now (Simulation)",
    processing: "Processing Payment...",
    payLater: "Pay Later"
  },
  bookingHistory: {
    title: "My Booking History",
    noBookings: "You have no bookings yet.",
    bookNow: "Book a Pitch Now",
    payNow: "Pay Now"
  },
  adminDashboard: {
    title: "Admin Dashboard",
    subtitle: "Manage your fields and view incoming bookings.",
    manageFields: "Manage Fields",
    manageFieldsDesc: "Add, edit, or remove football pitches from the system.",
    allBookings: "All Bookings",
    allBookingsDesc: "View and manage all user reservations."
  },
  manageFields: {
    title: "Manage Fields",
    addBtn: "+ Add New Field",
    edit: "Edit",
    delete: "Delete",
    noFields: "No fields added yet.",
    modalEdit: "Edit Field",
    modalAdd: "Add New Field",
    fieldName: "Field Name",
    location: "Location",
    price: "Price Per Hour ($)",
    image: "Field Image",
    imageSelected: "Image selected",
    description: "Description",
    cancel: "Cancel",
    save: "Save Field",
    saving: "Saving..."
  },
  viewBookings: {
    title: "System Bookings",
    noBookings: "No bookings exist in the system.",
    colId: "ID",
    colField: "Field",
    colUserId: "User ID",
    colDate: "Date & Time",
    colAmount: "Amount",
    colStatus: "Status"
  }
};
