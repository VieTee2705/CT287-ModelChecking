using System.Globalization;
using CalcCheck.Core.Abstractions;
using CalcCheck.Core.Lexing;
using CalcCheck.Core.Parsing;

namespace CalcCheck.Core.Evaluation;

public sealed record EvalResult(
    bool Success,
    double Value,
    string FormattedValue,
    IReadOnlyDictionary<AstNode, double> NodeValues,
    string? ErrorMessage = null)
{
    public static EvalResult Ok(double value, string formatted, IReadOnlyDictionary<AstNode, double> nodeValues) =>
        new(true, value, formatted, nodeValues);

    public static EvalResult Failure(string message, IReadOnlyDictionary<AstNode, double> nodeValues) =>
        new(false, double.NaN, "Error", nodeValues, message);
}

/// <summary>
/// Bộ định giá AST duyệt hậu thứ tự (Post-order) kèm kiểm tra an toàn P5 (Chia 0, NaN, Overflow).
/// </summary>
public sealed class AstEvaluator : IEvaluator
{
    public EvalResult Evaluate(AstNode root)
    {
        var nodeValues = new Dictionary<AstNode, double>(ReferenceEqualityComparer.Instance);

        try
        {
            var value = EvaluateNode(root, nodeValues);
            var normalized = NormalizeZero(value);
            var formatted = FormatNumber(normalized);
            return EvalResult.Ok(normalized, formatted, nodeValues);
        }
        catch (ArithmeticDomainException ex)
        {
            return EvalResult.Failure(ex.Message, nodeValues);
        }
    }

    private static double EvaluateNode(AstNode node, Dictionary<AstNode, double> nodeValues)
    {
        double result = node switch
        {
            NumberNode num => num.Value,
            UnaryOpNode unary => EvaluateUnary(unary, nodeValues),
            BinaryOpNode binary => EvaluateBinary(binary, nodeValues),
            _ => throw new ArithmeticDomainException($"Nút AST không được hỗ trợ: {node.GetType().Name}")
        };

        if (double.IsNaN(result))
        {
            throw new ArithmeticDomainException("Lỗi toán học [P5]: phép toán không xác định (NaN).");
        }

        if (double.IsInfinity(result))
        {
            throw new ArithmeticDomainException("Lỗi toán học [P5]: tràn số học (Overflow / Infinity).");
        }

        result = NormalizeZero(result);
        nodeValues[node] = result;
        return result;
    }

    private static double EvaluateUnary(UnaryOpNode unary, Dictionary<AstNode, double> nodeValues)
    {
        var operand = EvaluateNode(unary.Operand, nodeValues);
        return unary.Operator == TokenType.MINUS
            ? -operand
            : throw new ArithmeticDomainException($"Toán tử một ngôi không hợp lệ: {unary.Operator}");
    }

    private static double EvaluateBinary(BinaryOpNode binary, Dictionary<AstNode, double> nodeValues)
    {
        var left = EvaluateNode(binary.Left, nodeValues);
        var right = EvaluateNode(binary.Right, nodeValues);

        return binary.Operator switch
        {
            TokenType.PLUS => left + right,
            TokenType.MINUS => left - right,
            TokenType.MUL => left * right,
            TokenType.DIV => DivideSafe(left, right),
            TokenType.POW => Math.Pow(left, right),
            _ => throw new ArithmeticDomainException($"Toán tử hai ngôi không hợp lệ: {binary.Operator}")
        };
    }

    private static double DivideSafe(double left, double right)
    {
        if (Math.Abs(right) == 0.0)
        {
            throw new ArithmeticDomainException("Lỗi chia cho 0 [P5]: mẫu số của phép chia bằng 0.");
        }

        return left / right;
    }

    private static double NormalizeZero(double value) => value == 0.0 ? 0.0 : value;

    public static string FormatNumber(double value)
    {
        var normalized = NormalizeZero(value);
        // Tránh ký hiệu khoa học E+ cho các số thông thường để nối phép tính Ans luôn hợp lệ với DfaLexer
        if (Math.Abs(normalized) < 1e15 && (normalized == 0.0 || Math.Abs(normalized) >= 1e-9))
        {
            var rounded = Math.Round(normalized, 12);
            return rounded.ToString("0.############", CultureInfo.InvariantCulture);
        }

        return normalized.ToString("0.############", CultureInfo.InvariantCulture);
    }

    private sealed class ArithmeticDomainException(string message) : Exception(message);
}
