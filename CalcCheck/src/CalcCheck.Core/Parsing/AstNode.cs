using System.Globalization;
using CalcCheck.Core.Lexing;

namespace CalcCheck.Core.Parsing;

/// <summary>
/// Cây cú pháp trừu tượng (AST) sinh bởi LL1Parser.
/// </summary>
public abstract record AstNode
{
    public abstract string Label { get; }
}

public sealed record NumberNode(double Value, int Position) : AstNode
{
    public override string Label => $"Number ({Value.ToString("0.############", CultureInfo.InvariantCulture)})";
}

public sealed record UnaryOpNode(TokenType Operator, AstNode Operand, int Position) : AstNode
{
    public override string Label => $"UnaryOp ({TokenSymbol(Operator)})";

    private static string TokenSymbol(TokenType op) => op == TokenType.MINUS ? "-" : op.ToString();
}

public sealed record BinaryOpNode(TokenType Operator, AstNode Left, AstNode Right, int Position) : AstNode
{
    public override string Label => $"BinaryOp ({TokenSymbol(Operator)})";

    private static string TokenSymbol(TokenType op) => op switch
    {
        TokenType.PLUS => "+",
        TokenType.MINUS => "-",
        TokenType.MUL => "*",
        TokenType.DIV => "/",
        TokenType.POW => "^",
        _ => op.ToString()
    };
}
