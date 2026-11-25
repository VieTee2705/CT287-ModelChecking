# CalcCheck (.NET 8 WPF Solution) — Hướng dẫn Chạy & Demo Nhanh

Thư mục này chứa mã nguồn Solution **[CalcCheck.sln](CalcCheck.sln)** gồm 3 dự án:
1. **`src/CalcCheck.Core`** (`net8.0`): Lõi xử lý hình thức thuần C# (**Zero-Eval**: `UiStateMachine`, `DfaLexer`, `LL1Grammar`, `LL1Parser`, `AstEvaluator`, `CalculatorEngine`).
2. **`src/CalcCheck.Wpf`** (`net8.0-windows`): Giao diện máy tính cá nhân Desktop WPF (MVVM) tích hợp **Chế độ Trực quan hóa Học thuật (*Academic Inspector Mode* — 4 Tab)** và **5 kịch bản *Preset Demo***.
3. **`tests/CalcCheck.Tests`** (`net8.0-windows`): Bộ kiểm thử tự động **xUnit + Moq** (59/59 ca đạt 100%, bao gồm kiểm chứng tự động 6 tính chất hình thức `P1 → P6`).

---

## 1. Các lệnh thực thi chính

Mở terminal tại thư mục `CalcCheck/` này và chạy:

```powershell
# Biên dịch toàn bộ Solution ở chế độ Release (0 Warning, 0 Error)
dotnet build CalcCheck.sln -c Release

# Khởi chạy ứng dụng máy tính cá nhân Desktop WPF
dotnet run --project src\CalcCheck.Wpf\CalcCheck.Wpf.csproj

# Chạy toàn bộ 59 ca kiểm thử tự động (xUnit + Moq & Kiểm chứng P1 → P6)
dotnet test CalcCheck.sln -c Release
```

---

## 2. Trình diễn nhanh 5 kịch bản Preset Demo trên giao diện

Khi cửa sổ ứng dụng mở lên, chọn lần lượt 5 kịch bản trên thanh **`Preset Demo`** ở góc phải phía trên và bấm **`Chạy Demo`**:

1. **`1. Ưu tiên & Kết hợp trái (= 16)`** → Biểu thức `-2^2+(10-3-2)*4`  
   Kiểm chứng lũy thừa `^` ưu tiên cao hơn dấu âm `-` (`-2^2 = -4`), phép trừ kết hợp trái (`(10-3)-2 = 5`) và nhân trước cộng (`-4 + 20 = 16`).
2. **`2. Lũy thừa kết hợp phải & mũ âm (= 512.125)`** → Biểu thức `2^3^2+2^-3`  
   Kiểm chứng lũy thừa kết hợp phải (`2^(3^2) = 512`) và số mũ âm không cần ngoặc (`2^-3 = 0.125`).
3. **`3. Phản ví dụ lỗi Từ vựng (Lexer Trap)`** → Biểu thức `12.3.4+5`  
   Kích hoạt trạng thái bẫy `qE_LEX_ERROR` trong `DfaLexer`, chỉ rõ vị trí dấu chấm thứ hai bị lỗi tại chỉ mục `4`.
4. **`4. Phản ví dụ lỗi Cú pháp LL(1)`** → Biểu thức `(3+*2)`  
   Dừng ngay tại ô bảng `T[T, *]` trống trên **Tab 3 (`LL(1) Stack Trace`)** và liệt kê chính xác tập Token kỳ vọng `{ num, (, - }`.
5. **`5. Phản ví dụ Chia cho 0 (An toàn P5)`** → Biểu thức `100/(5-5)`  
   Lexer và `LL(1)` Parser dựng xong cây AST, `AstEvaluator` bắt lỗi mẫu số `(5-5) = 0` và chuyển máy vào trạng thái an toàn `S7_ERROR`; nhấn phím **`AC`** phục hồi sạch về `S0_INIT` (**Tính chất P2**).

---

## 3. Tài liệu liên kết
- Bản hướng dẫn tổng thể và kịch bản thuyết trình chi tiết: **[../README.md](../README.md)**
- Hướng dẫn giải thích từng bước xây dựng dự án từ A đến Z: **[../Huong_Dan_Xay_Dung_CalcCheck_Tu_A_Den_Z.md](../Huong_Dan_Xay_Dung_CalcCheck_Tu_A_Den_Z.md)**
- Báo cáo kết quả kiểm thử CSV (59/59 Passed): **[TestReport.csv](TestReport.csv)**
- Nguồn tái tạo ngược 6 sơ đồ/đồ thị trong báo cáo: **[docs/diagrams/README_Diagrams.md](docs/diagrams/README_Diagrams.md)**
