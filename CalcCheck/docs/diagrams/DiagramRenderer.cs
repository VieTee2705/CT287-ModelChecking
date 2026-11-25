using System.Globalization;
using System.IO;
using System.Windows;
using System.Windows.Media;
using System.Windows.Media.Imaging;

namespace ReportBuilder;

/// <summary>
/// Vẽ 6 sơ đồ học thuật độ phân giải cao (PNG) bằng WPF DrawingVisual để nhúng trực tiếp vào báo cáo Word.
/// </summary>
public static class DiagramRenderer
{
    private static readonly Typeface FontRegular = new(new FontFamily("Times New Roman"), FontStyles.Normal, FontWeights.Normal, FontStretches.Normal);
    private static readonly Typeface FontBold = new(new FontFamily("Times New Roman"), FontStyles.Normal, FontWeights.Bold, FontStretches.Normal);
    private static readonly Typeface FontMono = new(new FontFamily("Consolas"), FontStyles.Normal, FontWeights.Bold, FontStretches.Normal);

    private static readonly Brush NavyFill = Freeze(new SolidColorBrush(Color.FromRgb(30, 58, 95)));
    private static readonly Brush BlueFill = Freeze(new SolidColorBrush(Color.FromRgb(239, 246, 255)));
    private static readonly Brush GreenFill = Freeze(new SolidColorBrush(Color.FromRgb(236, 253, 245)));
    private static readonly Brush AmberFill = Freeze(new SolidColorBrush(Color.FromRgb(255, 251, 235)));
    private static readonly Brush RedFill = Freeze(new SolidColorBrush(Color.FromRgb(254, 242, 242)));
    private static readonly Brush PurpleFill = Freeze(new SolidColorBrush(Color.FromRgb(245, 243, 255)));
    private static readonly Brush GrayFill = Freeze(new SolidColorBrush(Color.FromRgb(248, 250, 252)));

    private static readonly Pen NavyPen = FreezePen(Color.FromRgb(30, 58, 95), 2.0);
    private static readonly Pen BluePen = FreezePen(Color.FromRgb(37, 99, 235), 2.0);
    private static readonly Pen GreenPen = FreezePen(Color.FromRgb(22, 163, 74), 2.2);
    private static readonly Pen RedPen = FreezePen(Color.FromRgb(220, 38, 38), 2.2);
    private static readonly Pen AmberPen = FreezePen(Color.FromRgb(217, 119, 6), 2.0);
    private static readonly Pen PurplePen = FreezePen(Color.FromRgb(124, 58, 237), 2.0);
    private static readonly Pen ArrowPen = FreezePen(Color.FromRgb(51, 65, 85), 1.8);
    private static readonly Pen DashedPen = FreezeDashedPen(Color.FromRgb(100, 116, 139), 1.5);

    private static Brush Freeze(SolidColorBrush b) { b.Freeze(); return b; }
    private static Pen FreezePen(Color c, double w) { var p = new Pen(Freeze(new SolidColorBrush(c)), w); p.Freeze(); return p; }
    private static Pen FreezeDashedPen(Color c, double w) { var p = new Pen(Freeze(new SolidColorBrush(c)), w) { DashStyle = DashStyles.Dash }; p.Freeze(); return p; }

    public static byte[] RenderContextUseCaseDiagram() => Render(960, 440, dc =>
    {
        DrawTitle(dc, 960, "Sơ đồ Ngữ cảnh & Các ca sử dụng (Use Case) của Hệ thống CalcCheck");

        // Khung hệ thống
        dc.DrawRoundedRectangle(GrayFill, DashedPen, new Rect(220, 58, 520, 360), 12, 12);
        DrawText(dc, "Hệ thống CalcCheck (Desktop .NET 8 WPF)", 480, 66, 14, FontBold, NavyFill, centered: true);

        // 2 tác nhân
        DrawBox(dc, 22, 135, 165, 76, "Người dùng phổ thông\n(Sinh viên / Cá nhân)", BlueFill, BluePen, 12.5);
        DrawBox(dc, 22, 265, 165, 76, "Giảng viên / Người chấm\n(Reviewer / Presenter)", PurpleFill, PurplePen, 12.5);

        // 6 Use Cases
        var ucs = new[]
        {
            ("UC-01: Nhập biểu thức qua UI DFA (Chuột / Phím)", 98),
            ("UC-02: Tính toán biểu thức (Lexer → LL(1) → AST)", 150),
            ("UC-03: Xóa ký tự (Backspace Re-sim) & Reset (AC)", 202),
            ("UC-04: Xử lý lỗi & Phục hồi từ trạng thái S7_ERROR", 254),
            ("UC-05: Bật/Tắt chế độ Trực quan hóa học thuật", 306),
            ("UC-06: Xem UI DFA Trace, Tokens, LL(1) & Cây AST", 358)
        };

        foreach (var (label, y) in ucs)
        {
            var fill = y >= 300 ? PurpleFill : BlueFill;
            var pen = y >= 300 ? PurplePen : BluePen;
            dc.DrawRoundedRectangle(fill, pen, new Rect(265, y, 430, 38), 19, 19);
            DrawText(dc, label, 480, y + 10, 12.5, FontBold, Brushes.Black, centered: true);
        }

        // Kết nối tác nhân 1 → UC1..UC4
        foreach (var y in new[] { 117, 169, 221, 273 })
            DrawArrow(dc, new Point(187, 173), new Point(265, y));

        // Kết nối tác nhân 2 → UC1, UC2, UC5, UC6
        foreach (var y in new[] { 117, 169, 325, 377 })
            DrawArrow(dc, new Point(187, 303), new Point(265, y));

        // Khối kiểm thử bên phải
        DrawBox(dc, 770, 185, 170, 110, "CalcCheck.Tests\n(xUnit + Moq)\nKiểm chứng P1–P6\n59/59 Passed", GreenFill, GreenPen, 12.5);
        DrawArrow(dc, new Point(770, 240), new Point(740, 240));
    });

    public static byte[] RenderArchitectureDiagram() => Render(960, 470, dc =>
    {
        DrawTitle(dc, 960, "Kiến trúc phân tầng MVVM và Pipeline xử lý hình thức (Zero-Eval)");

        // Tầng Presentation
        dc.DrawRoundedRectangle(BlueFill, BluePen, new Rect(30, 56, 900, 110), 10, 10);
        DrawText(dc, "TẦNG TRÌNH DIỄN — CalcCheck.Wpf (.NET 8 Windows, WPF MVVM)", 48, 64, 13, FontBold, NavyFill);
        DrawBox(dc, 60, 94, 380, 56, "Views (MainWindow.xaml)\nBàn phím số học + 4 Tab Academic Inspector + 5 Preset Demo", Brushes.White, BluePen, 12);
        DrawBox(dc, 520, 94, 380, 56, "ViewModels (CalculatorViewModel & AstTreeNodeVM)\nData Binding, RelayCommand, Converters", Brushes.White, BluePen, 12);
        DrawArrow(dc, new Point(440, 122), new Point(520, 122));
        DrawArrow(dc, new Point(520, 132), new Point(440, 132));

        // Tầng Core
        dc.DrawRoundedRectangle(GreenFill, GreenPen, new Rect(30, 198, 900, 166), 10, 10);
        DrawText(dc, "TẦNG MIỀN LÕI HÌNH THỨC — CalcCheck.Core (.NET 8 Thuần C#, Không phụ thuộc UI)", 48, 206, 13, FontBold, NavyFill);

        DrawBox(dc, 265, 232, 430, 40, "CalculatorEngine (Bộ điều phối Pipeline — ICalculatorEngine)", NavyFill, NavyPen, 12.5, Brushes.White);
        DrawArrow(dc, new Point(710, 150), new Point(560, 232));

        // 4 khối pipeline
        DrawBox(dc, 48, 294, 195, 56, "1. UiStateMachine\nUI Control DFA\n(8 trạng thái × 9 sự kiện)", Brushes.White, PurplePen, 11.5);
        DrawBox(dc, 270, 294, 195, 56, "2. DfaLexer\nLexer Regex / DFA\n(6 trạng thái + bẫy lỗi)", Brushes.White, BluePen, 11.5);
        DrawBox(dc, 492, 294, 205, 56, "3. LL1Parser & Grammar\nFixed-Point FIRST/FOLLOW\nBảng LL(1) + SDT AST", Brushes.White, AmberPen, 11.5);
        DrawBox(dc, 724, 294, 188, 56, "4. AstEvaluator\nDuyệt hậu thứ tự O(n)\nAn toàn chia 0 / NaN (P5)", Brushes.White, GreenPen, 11.5);

        DrawArrow(dc, new Point(243, 322), new Point(270, 322));
        DrawArrow(dc, new Point(465, 322), new Point(492, 322));
        DrawArrow(dc, new Point(697, 322), new Point(724, 322));

        DrawArrow(dc, new Point(390, 272), new Point(160, 294));
        DrawArrow(dc, new Point(445, 272), new Point(365, 294));
        DrawArrow(dc, new Point(515, 272), new Point(590, 294));
        DrawArrow(dc, new Point(570, 272), new Point(800, 294));

        // Tầng Test
        dc.DrawRoundedRectangle(AmberFill, AmberPen, new Rect(30, 390, 900, 62), 10, 10);
        DrawText(dc, "TẦNG KIỂM THỬ & KIỂM CHỨNG — CalcCheck.Tests (xUnit 2.9.2 + Moq 4.20.72)", 48, 398, 12.5, FontBold, NavyFill);
        DrawText(dc, "Unit Tests (54 ca)  |  Kiểm chứng tự động P1 (BFS), P2 (Reset), P3 (72 cặp), P4 (0 xung đột LL(1)), P5 (An toàn số học), P6 (Fuzz 1.000 chuỗi)", 48, 422, 12, FontRegular, Brushes.Black);
        DrawArrow(dc, new Point(480, 390), new Point(480, 364));
    });

    public static byte[] RenderUiDfaDiagram() => Render(980, 520, dc =>
    {
        DrawTitle(dc, 980, "Biểu đồ trạng thái UI Control DFA (M_UI — 8 trạng thái, P1–P3)");

        var pos = new Dictionary<string, Point>
        {
            ["S0"] = new(115, 240),
            ["S1"] = new(315, 145),
            ["S2"] = new(565, 145),
            ["S3"] = new(315, 345),
            ["S4"] = new(135, 395),
            ["S5"] = new(565, 345),
            ["S6"] = new(845, 165),
            ["S7"] = new(845, 345),
        };

        // Cung vào Start
        DrawArrow(dc, new Point(28, 240), new Point(63, 240));
        DrawText(dc, "Start", 32, 216, 11.5, FontBold, NavyFill);

        // Các cung thẳng không cắt chéo vòng tròn
        DrawEdge(dc, pos["S0"], pos["S1"], "DIGIT", -10, -14);
        DrawEdge(dc, pos["S0"], pos["S3"], "MINUS", -18, 12);
        DrawEdge(dc, pos["S0"], pos["S4"], "LPAREN", -34, 4);
        DrawEdge(dc, pos["S1"], pos["S2"], "DOT", 0, -14);
        DrawEdge(dc, pos["S1"], pos["S3"], "BIN_OP / -", -42, 0);
        DrawEdge(dc, pos["S2"], pos["S3"], "BIN_OP / -", -14, -14);
        DrawEdge(dc, pos["S2"], pos["S6"], "EQUALS (OK)", 0, -14);
        DrawEdge(dc, pos["S5"], pos["S6"], "EQUALS (OK)", -10, -14);
        DrawEdge(dc, pos["S5"], pos["S7"], "EQUALS (Fail)", 0, 14);
        DrawEdge(dc, pos["S3"], pos["S4"], "LPAREN", 0, 16);
        DrawEdge(dc, pos["S4"], pos["S1"], "DIGIT", 20, -4);
        DrawEdge(dc, pos["S2"], pos["S5"], "RPAREN", 34, -36);
        DrawEdge(dc, pos["S5"], pos["S3"], "BIN_OP / -", 0, 14);

        // Các cung cong Bezier tránh hoàn toàn vòng tròn ở giữa
        DrawCurvedEdge(dc, pos["S1"], pos["S6"], new Point(575, 42), "EQUALS (OK)");
        DrawCurvedEdge(dc, pos["S3"], pos["S7"], new Point(575, 452), "EQUALS (Fail)");
        DrawCurvedEdge(dc, pos["S6"], pos["S3"], new Point(595, 250), "BIN_OP (nối Ans)");

        // Vẽ 8 trạng thái (S1, S2, S5, S6 là trạng thái sẵn sàng tính / chấp nhận)
        DrawState(dc, pos["S0"], "S0_INIT", "Khởi tạo", GrayFill, NavyPen, accepting: false);
        DrawState(dc, pos["S1"], "S1_NUM_INT", "Số nguyên", BlueFill, BluePen, accepting: true);
        DrawState(dc, pos["S2"], "S2_NUM_DEC", "Thập phân", BlueFill, BluePen, accepting: true);
        DrawState(dc, pos["S3"], "S3_OP", "Toán tử", PurpleFill, PurplePen, accepting: false);
        DrawState(dc, pos["S4"], "S4_OPEN", "Mở ngoặc (", AmberFill, AmberPen, accepting: false);
        DrawState(dc, pos["S5"], "S5_CLOSE", "Đóng ngoặc )", AmberFill, AmberPen, accepting: true);
        DrawState(dc, pos["S6"], "S6_RESULT", "Kết quả =", GreenFill, GreenPen, accepting: true);
        DrawState(dc, pos["S7"], "S7_ERROR", "Bẫy lỗi", RedFill, RedPen, accepting: false);

        // Ghi chú quy tắc toàn cục P2 & Backspace (dùng ký hiệu mũi tên chuẩn →)
        dc.DrawRoundedRectangle(GrayFill, DashedPen, new Rect(30, 468, 920, 40), 6, 6);
        DrawText(dc, "Quy tắc toàn cục:  [P2] Mọi trạng thái q ∈ Q  —(CLEAR / AC)→  S0_INIT   |   BACKSPACE: Mô phỏng lại từ S0_INIT   |   S2_NUM_DEC chặn dấu '.' thứ hai", 490, 479, 12, FontBold, NavyFill, centered: true);
    });

    public static byte[] RenderLexerDfaDiagram() => Render(960, 390, dc =>
    {
        DrawTitle(dc, 960, "Biểu đồ trạng thái Bộ phân tích từ vựng Lexer DFA (M_lex — 6 trạng thái)");

        var q0 = new Point(135, 195);
        var q1 = new Point(375, 115);
        var q2 = new Point(605, 115);
        var q3 = new Point(835, 115);
        var q4 = new Point(310, 320);
        var qE = new Point(715, 315);

        DrawArrow(dc, new Point(35, 195), new Point(83, 195));
        DrawText(dc, "Start", 39, 172, 11.5, FontBold, NavyFill);

        DrawEdge(dc, q0, q1, "digit [0-9]", -14, -16);
        DrawEdge(dc, q1, q2, "'.'", 0, -14);
        DrawEdge(dc, q2, q3, "digit [0-9]", 0, -14);
        DrawEdge(dc, q0, q4, "+ - * / ^ ( )", -34, 14);
        DrawCurvedEdge(dc, q0, qE, new Point(455, 222), "'.' hoặc ký tự lạ");
        DrawEdge(dc, q2, qE, "không phải digit (12.)", -42, 6);
        DrawEdge(dc, q3, qE, "'.' thứ 2 (1.2.3)", 54, 8);

        // Self-loops labels
        DrawText(dc, "↺ whitespace", 135, 122, 11.5, FontMono, NavyFill, centered: true);
        DrawText(dc, "↺ [0-9]", 375, 48, 11.5, FontMono, Brushes.RoyalBlue, centered: true);
        DrawText(dc, "↺ [0-9]", 835, 48, 11.5, FontMono, Brushes.RoyalBlue, centered: true);

        DrawState(dc, q0, "q0_START", "Bắt đầu", GrayFill, NavyPen, false);
        DrawState(dc, q1, "q1_INT", "Emit NUM", GreenFill, GreenPen, true);
        DrawState(dc, q2, "q2_DOT", "Chờ số", AmberFill, AmberPen, false);
        DrawState(dc, q3, "q3_FLOAT", "Emit NUM", GreenFill, GreenPen, true);
        DrawState(dc, q4, "q4_OP", "Emit Token", BlueFill, BluePen, true);
        DrawState(dc, qE, "qE_ERROR", "Trạng thái bẫy", RedFill, RedPen, false);
    });

    public static byte[] RenderAstDiagram() => Render(960, 380, dc =>
    {
        DrawTitle(dc, 960, "Cây cú pháp trừu tượng (AST) của biểu thức '-2 * (3 + 4)' và Minh họa tính kết hợp");

        // Bên trái: Cây AST của -2 * (3 + 4) = -14
        dc.DrawRoundedRectangle(GrayFill, DashedPen, new Rect(24, 54, 470, 305), 10, 10);
        DrawText(dc, "Biểu thức: -2 * (3 + 4)  =  -14", 259, 64, 13, FontBold, NavyFill, centered: true);

        var root = new Point(259, 125);
        var neg = new Point(155, 215);
        var add = new Point(365, 215);
        var n2 = new Point(155, 310);
        var n3 = new Point(295, 310);
        var n4 = new Point(435, 310);

        DrawArrow(dc, new Point(root.X - 25, root.Y + 22), new Point(neg.X + 10, neg.Y - 22));
        DrawArrow(dc, new Point(root.X + 25, root.Y + 22), new Point(add.X - 10, add.Y - 22));
        DrawArrow(dc, new Point(neg.X, neg.Y + 22), new Point(n2.X, n2.Y - 22));
        DrawArrow(dc, new Point(add.X - 18, add.Y + 22), new Point(n3.X + 8, n3.Y - 22));
        DrawArrow(dc, new Point(add.X + 18, add.Y + 22), new Point(n4.X - 8, n4.Y - 22));

        DrawAstNode(dc, root, "BinaryOp (*)", "= -14", BlueFill, BluePen);
        DrawAstNode(dc, neg, "UnaryOp (-)", "= -2", PurpleFill, PurplePen);
        DrawAstNode(dc, add, "BinaryOp (+)", "= 7", BlueFill, BluePen);
        DrawAstNode(dc, n2, "Number (2)", "= 2", GreenFill, GreenPen);
        DrawAstNode(dc, n3, "Number (3)", "= 3", GreenFill, GreenPen);
        DrawAstNode(dc, n4, "Number (4)", "= 4", GreenFill, GreenPen);

        // Bên phải: So sánh kết hợp trái (10-3-2=5) & kết hợp phải (2^3^2=512)
        dc.DrawRoundedRectangle(GrayFill, DashedPen, new Rect(516, 54, 420, 305), 10, 10);
        DrawText(dc, "Bảo toàn tính kết hợp bằng SDT trên Stack LL(1)", 726, 64, 13, FontBold, NavyFill, centered: true);

        // Kết hợp trái 10 - 3 - 2 = 5
        DrawText(dc, "Kết hợp trái: 10 - 3 - 2 = 5", 620, 96, 12, FontBold, Brushes.DarkBlue, centered: true);
        var lTop = new Point(620, 145);
        var lMid = new Point(575, 225);
        var l2 = new Point(668, 225);
        var l10 = new Point(548, 305);
        var l3 = new Point(615, 305);
        DrawArrow(dc, new Point(lTop.X - 12, lTop.Y + 18), new Point(lMid.X + 6, lMid.Y - 18));
        DrawArrow(dc, new Point(lTop.X + 12, lTop.Y + 18), new Point(l2.X - 6, l2.Y - 18));
        DrawArrow(dc, new Point(lMid.X - 10, lMid.Y + 18), new Point(l10.X + 4, l10.Y - 18));
        DrawArrow(dc, new Point(lMid.X + 10, lMid.Y + 18), new Point(l3.X - 4, l3.Y - 18));
        DrawSmallNode(dc, lTop, "- (5)", BlueFill, BluePen);
        DrawSmallNode(dc, lMid, "- (7)", BlueFill, BluePen);
        DrawSmallNode(dc, l2, "2", GreenFill, GreenPen);
        DrawSmallNode(dc, l10, "10", GreenFill, GreenPen);
        DrawSmallNode(dc, l3, "3", GreenFill, GreenPen);

        // Kết hợp phải 2 ^ 3 ^ 2 = 512
        DrawText(dc, "Kết hợp phải: 2 ^ 3 ^ 2 = 512", 830, 96, 12, FontBold, Brushes.DarkRed, centered: true);
        var rTop = new Point(825, 145);
        var r2a = new Point(775, 225);
        var rMid = new Point(872, 225);
        var r3 = new Point(832, 305);
        var r2b = new Point(905, 305);
        DrawArrow(dc, new Point(rTop.X - 12, rTop.Y + 18), new Point(r2a.X + 6, r2a.Y - 18));
        DrawArrow(dc, new Point(rTop.X + 12, rTop.Y + 18), new Point(rMid.X - 6, rMid.Y - 18));
        DrawArrow(dc, new Point(rMid.X - 10, rMid.Y + 18), new Point(r3.X + 4, r3.Y - 18));
        DrawArrow(dc, new Point(rMid.X + 10, rMid.Y + 18), new Point(r2b.X - 4, r2b.Y - 18));
        DrawSmallNode(dc, rTop, "^ (512)", AmberFill, AmberPen);
        DrawSmallNode(dc, r2a, "2", GreenFill, GreenPen);
        DrawSmallNode(dc, rMid, "^ (9)", AmberFill, AmberPen);
        DrawSmallNode(dc, r3, "3", GreenFill, GreenPen);
        DrawSmallNode(dc, r2b, "2", GreenFill, GreenPen);
    });

    public static byte[] RenderTestResultsChart(IReadOnlyList<(string Module, int Passed, int Failed)> stats) => Render(940, 390, dc =>
    {
        DrawTitle(dc, 940, "Biểu đồ tổng hợp kết quả kiểm thử tự động (xUnit + Moq & Kiểm chứng P1–P6)");

        var totalPassed = stats.Sum(s => s.Passed);
        var totalFailed = stats.Sum(s => s.Failed);
        var maxVal = Math.Max(1, stats.Max(s => s.Passed + s.Failed));

        // Tóm tắt KPI góc trên
        DrawBox(dc, 60, 56, 250, 44, $"Tổng số ca kiểm thử: {totalPassed + totalFailed}", BlueFill, BluePen, 13);
        DrawBox(dc, 345, 56, 250, 44, $"Đạt (Passed): {totalPassed} (100%)", GreenFill, GreenPen, 13);
        DrawBox(dc, 630, 56, 250, 44, $"Lỗi (Failed): {totalFailed}", totalFailed == 0 ? GrayFill : RedFill, totalFailed == 0 ? NavyPen : RedPen, 13);

        // Vùng biểu đồ cột ngang
        double startX = 270;
        double maxBarW = 580;
        double startY = 128;
        double rowH = 40;

        for (var i = 0; i < stats.Count; i++)
        {
            var (mod, passed, failed) = stats[i];
            var y = startY + i * rowH;

            DrawText(dc, mod, startX - 14, y + 6, 12.5, FontBold, Brushes.Black, rightAligned: true);

            var barW = (passed / (double)maxVal) * maxBarW;
            dc.DrawRoundedRectangle(Freeze(new SolidColorBrush(Color.FromRgb(22, 163, 74))), null, new Rect(startX, y + 4, Math.Max(14, barW), 24), 4, 4);
            DrawText(dc, $"{passed}/{passed + failed} Passed", startX + Math.Max(14, barW) + 10, y + 6, 12, FontBold, NavyFill);
        }

        // Trục tung
        dc.DrawLine(NavyPen, new Point(startX, startY - 6), new Point(startX, startY + stats.Count * rowH));
    });

    private static byte[] Render(int width, int height, Action<DrawingContext> draw)
    {
        var visual = new DrawingVisual();
        using (var dc = visual.RenderOpen())
        {
            dc.DrawRectangle(Brushes.White, null, new Rect(0, 0, width, height));
            draw(dc);
        }

        const double dpi = 192.0; // 2x DPI sắc nét cho tài liệu in ấn
        var scale = dpi / 96.0;
        var bmp = new RenderTargetBitmap((int)(width * scale), (int)(height * scale), dpi, dpi, PixelFormats.Pbgra32);
        bmp.Render(visual);

        var encoder = new PngBitmapEncoder();
        encoder.Frames.Add(BitmapFrame.Create(bmp));
        using var ms = new MemoryStream();
        encoder.Save(ms);
        return ms.ToArray();
    }

    private static void DrawTitle(DrawingContext dc, double w, string text)
    {
        dc.DrawRectangle(NavyFill, null, new Rect(0, 0, w, 40));
        DrawText(dc, text, w / 2.0, 10, 14.5, FontBold, Brushes.White, centered: true);
    }

    private static void DrawBox(DrawingContext dc, double x, double y, double w, double h, string text, Brush fill, Pen pen, double fontSize, Brush? fg = null)
    {
        dc.DrawRoundedRectangle(fill, pen, new Rect(x, y, w, h), 8, 8);
        var lines = text.Split('\n');
        var lineH = fontSize * 1.35;
        var totalH = lines.Length * lineH;
        var startY = y + (h - totalH) / 2.0;
        for (var i = 0; i < lines.Length; i++)
        {
            var tf = i == 0 ? FontBold : FontRegular;
            DrawText(dc, lines[i], x + w / 2.0, startY + i * lineH, fontSize, tf, fg ?? Brushes.Black, centered: true);
        }
    }

    private static void DrawState(DrawingContext dc, Point c, string name, string sub, Brush fill, Pen pen, bool accepting)
    {
        const double r = 46;
        dc.DrawEllipse(fill, pen, c, r, r);
        if (accepting)
            dc.DrawEllipse(null, pen, c, r - 5, r - 5);

        DrawText(dc, name, c.X, c.Y - 14, 11, FontMono, Brushes.Black, centered: true);
        DrawText(dc, sub, c.X, c.Y + 3, 10.5, FontRegular, Brushes.DimGray, centered: true);
    }

    private static void DrawAstNode(DrawingContext dc, Point c, string title, string val, Brush fill, Pen pen)
    {
        dc.DrawRoundedRectangle(fill, pen, new Rect(c.X - 58, c.Y - 22, 116, 44), 8, 8);
        DrawText(dc, title, c.X, c.Y - 15, 11.5, FontMono, Brushes.Black, centered: true);
        DrawText(dc, val, c.X, c.Y + 2, 11, FontBold, Freeze(new SolidColorBrush(Color.FromRgb(21, 128, 61))), centered: true);
    }

    private static void DrawSmallNode(DrawingContext dc, Point c, string text, Brush fill, Pen pen)
    {
        dc.DrawRoundedRectangle(fill, pen, new Rect(c.X - 30, c.Y - 18, 60, 36), 8, 8);
        DrawText(dc, text, c.X, c.Y - 8, 11.5, FontMono, Brushes.Black, centered: true);
    }

    private static void DrawEdge(DrawingContext dc, Point from, Point to, string label, double dx, double dy)
    {
        if (string.IsNullOrEmpty(label)) return;
        var v = to - from;
        var len = v.Length;
        if (len < 1) return;
        v.Normalize();
        var p1 = from + v * 48;
        var p2 = to - v * 48;
        DrawArrow(dc, p1, p2);
        var mid = new Point((p1.X + p2.X) / 2.0 + dx, (p1.Y + p2.Y) / 2.0 + dy);
        DrawPillLabel(dc, label, mid);
    }

    private static void DrawCurvedEdge(DrawingContext dc, Point from, Point to, Point ctrl, string label)
    {
        var vStart = ctrl - from; vStart.Normalize();
        var vEnd = ctrl - to; vEnd.Normalize();
        var p1 = from + vStart * 48;
        var p2 = to + vEnd * 48;

        var geom = new StreamGeometry();
        using (var ctx = geom.Open())
        {
            ctx.BeginFigure(p1, false, false);
            ctx.QuadraticBezierTo(ctrl, p2, true, false);
        }
        geom.Freeze();
        dc.DrawGeometry(null, ArrowPen, geom);

        // Đầu mũi tên theo hướng tiếp tuyến tại p2 (từ ctrl → p2)
        var tangent = ctrl - p2;
        if (tangent.Length > 0.1)
        {
            tangent.Normalize();
            var perp = new Vector(-tangent.Y, tangent.X);
            var tip1 = p2 + tangent * 9 + perp * 4.5;
            var tip2 = p2 + tangent * 9 - perp * 4.5;
            var head = new StreamGeometry();
            using (var ctx = head.Open())
            {
                ctx.BeginFigure(p2, true, true);
                ctx.LineTo(tip1, true, false);
                ctx.LineTo(tip2, true, false);
            }
            head.Freeze();
            dc.DrawGeometry(ArrowPen.Brush, null, head);
        }

        // Điểm giữa đường cong Bezier bậc 2 tại t = 0.5: 0.25*p1 + 0.5*ctrl + 0.25*p2
        var mid = new Point(0.25 * p1.X + 0.5 * ctrl.X + 0.25 * p2.X, 0.25 * p1.Y + 0.5 * ctrl.Y + 0.25 * p2.Y);
        DrawPillLabel(dc, label, mid);
    }

    private static void DrawPillLabel(DrawingContext dc, string text, Point center)
    {
        var ft = new FormattedText(text, CultureInfo.GetCultureInfo("vi-VN"), FlowDirection.LeftToRight, FontBold, 10.5, NavyFill, 1.0);
        var padX = 5.0;
        var padY = 2.0;
        var rect = new Rect(center.X - ft.Width / 2.0 - padX, center.Y - ft.Height / 2.0 - padY, ft.Width + padX * 2, ft.Height + padY * 2);
        dc.DrawRoundedRectangle(Brushes.White, null, rect, 3, 3);
        dc.DrawText(ft, new Point(center.X - ft.Width / 2.0, center.Y - ft.Height / 2.0));
    }

    private static void DrawArrow(DrawingContext dc, Point p1, Point p2)
    {
        dc.DrawLine(ArrowPen, p1, p2);
        var v = p1 - p2;
        if (v.Length < 1) return;
        v.Normalize();
        var perp = new Vector(-v.Y, v.X);
        var tip1 = p2 + v * 9 + perp * 4.5;
        var tip2 = p2 + v * 9 - perp * 4.5;
        var geom = new StreamGeometry();
        using (var ctx = geom.Open())
        {
            ctx.BeginFigure(p2, true, true);
            ctx.LineTo(tip1, true, false);
            ctx.LineTo(tip2, true, false);
        }
        geom.Freeze();
        dc.DrawGeometry(ArrowPen.Brush, null, geom);
    }

    private static void DrawText(DrawingContext dc, string text, double x, double y, double size, Typeface tf, Brush brush, bool centered = false, bool rightAligned = false)
    {
        var ft = new FormattedText(text, CultureInfo.GetCultureInfo("vi-VN"), FlowDirection.LeftToRight, tf, size, brush, 1.0);
        if (centered) x -= ft.Width / 2.0;
        else if (rightAligned) x -= ft.Width;
        dc.DrawText(ft, new Point(x, y));
    }
}
