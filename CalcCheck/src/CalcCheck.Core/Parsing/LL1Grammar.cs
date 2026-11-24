using CalcCheck.Core.Lexing;

namespace CalcCheck.Core.Parsing;

/// <summary>
/// 8 biến (Nonterminals) của văn phạm chuẩn LL(1) G1 sau khi khử đệ quy trái và rút gọn tiền tố chung.
/// </summary>
public enum NonTerminal
{
    E,
    EPrime,
    T,
    TPrime,
    U,
    P,
    PPrime,
    A
}

public enum SemanticActionKind
{
    BuildBinaryPlus,
    BuildBinaryMinus,
    BuildBinaryMul,
    BuildBinaryDiv,
    BuildBinaryPow,
    BuildUnaryMinus
}

public abstract record StackItem;
public sealed record NonTerminalItem(NonTerminal Symbol) : StackItem
{
    public override string ToString() => LL1Grammar.FormatNonTerminal(Symbol);
}
public sealed record TerminalItem(TokenType Token) : StackItem
{
    public override string ToString() => LL1Grammar.FormatToken(Token);
}
public sealed record SemanticActionItem(SemanticActionKind Action) : StackItem
{
    public override string ToString() => $"@{Action}";
}

/// <summary>
/// Một luật sinh CFG kèm các hành động ngữ nghĩa (SDT) để dựng cây AST chuẩn tính kết hợp ngay trên stack LL(1).
/// </summary>
public sealed record Production(
    int Id,
    NonTerminal LeftHandSide,
    IReadOnlyList<StackItem> GrammarRhs,
    IReadOnlyList<StackItem> ExecutionRhs)
{
    public bool IsEpsilon => GrammarRhs.Count == 0;

    public string DisplayText =>
        $"{LL1Grammar.FormatNonTerminal(LeftHandSide)} -> {(IsEpsilon ? "ε" : string.Join(" ", GrammarRhs))}";
}

public sealed record FirstFollowRow(string NonTerminalName, string FirstSet, string FollowSet);

/// <summary>
/// Định nghĩa hình thức văn phạm G1 = (V, Sigma, E, P), tự động tính FIRST/FOLLOW bằng
/// thuật toán Lặp điểm bất động (Fixed-Point Iteration) và dựng bảng LL(1) kiểm tra 0 xung đột (P4).
/// </summary>
public sealed class LL1Grammar
{
    public NonTerminal StartSymbol => NonTerminal.E;
    public IReadOnlyList<Production> Productions { get; }
    public IReadOnlyDictionary<NonTerminal, IReadOnlySet<TokenType>> FirstSets { get; }
    public IReadOnlySet<NonTerminal> NullableNonTerminals { get; }
    public IReadOnlyDictionary<NonTerminal, IReadOnlySet<TokenType>> FollowSets { get; }
    public IReadOnlyDictionary<(NonTerminal, TokenType), Production> ParseTable { get; }

    public LL1Grammar()
    {
        Productions = BuildG1Productions();
        (FirstSets, NullableNonTerminals) = ComputeFirstSetsFixedPoint(Productions);
        FollowSets = ComputeFollowSetsFixedPoint(Productions, FirstSets, NullableNonTerminals);
        ParseTable = BuildLL1Table(Productions, FirstSets, NullableNonTerminals, FollowSets);
    }

    public bool TryLookup(NonTerminal nonTerminal, TokenType lookahead, out Production? production) =>
        ParseTable.TryGetValue((nonTerminal, lookahead), out production);

    public IReadOnlyList<TokenType> GetExpectedTokens(NonTerminal nonTerminal)
    {
        var expected = new List<TokenType>();
        foreach (var token in Enum.GetValues<TokenType>())
        {
            if (ParseTable.ContainsKey((nonTerminal, token)))
            {
                expected.Add(token);
            }
        }

        return expected;
    }

    public IReadOnlyList<FirstFollowRow> GetFirstFollowSummary()
    {
        var rows = new List<FirstFollowRow>();
        foreach (var nt in Enum.GetValues<NonTerminal>())
        {
            var firstItems = FirstSets[nt].Select(FormatToken).ToList();
            if (NullableNonTerminals.Contains(nt))
            {
                firstItems.Add("ε");
            }

            var followItems = FollowSets[nt].Select(FormatToken).ToList();
            rows.Add(new FirstFollowRow(
                FormatNonTerminal(nt),
                "{ " + string.Join(", ", firstItems) + " }",
                "{ " + string.Join(", ", followItems) + " }"));
        }

        return rows;
    }

    public static string FormatNonTerminal(NonTerminal nt) => nt switch
    {
        NonTerminal.E => "E",
        NonTerminal.EPrime => "E'",
        NonTerminal.T => "T",
        NonTerminal.TPrime => "T'",
        NonTerminal.U => "U",
        NonTerminal.P => "P",
        NonTerminal.PPrime => "P'",
        NonTerminal.A => "A",
        _ => nt.ToString()
    };

    public static string FormatToken(TokenType token) => token switch
    {
        TokenType.NUM => "num",
        TokenType.PLUS => "+",
        TokenType.MINUS => "-",
        TokenType.MUL => "*",
        TokenType.DIV => "/",
        TokenType.POW => "^",
        TokenType.LPAREN => "(",
        TokenType.RPAREN => ")",
        TokenType.EOF => "$",
        _ => token.ToString()
    };

    private static IReadOnlyList<Production> BuildG1Productions()
    {
        static StackItem Nt(NonTerminal n) => new NonTerminalItem(n);
        static StackItem Tm(TokenType t) => new TerminalItem(t);
        static StackItem Act(SemanticActionKind a) => new SemanticActionItem(a);

        return new List<Production>
        {
            // 1. E -> T E'
            new(1, NonTerminal.E,
                new[] { Nt(NonTerminal.T), Nt(NonTerminal.EPrime) },
                new[] { Nt(NonTerminal.T), Nt(NonTerminal.EPrime) }),

            // 2. E' -> + T @BuildBinaryPlus E'   (kết hợp trái!)
            new(2, NonTerminal.EPrime,
                new[] { Tm(TokenType.PLUS), Nt(NonTerminal.T), Nt(NonTerminal.EPrime) },
                new[] { Tm(TokenType.PLUS), Nt(NonTerminal.T), Act(SemanticActionKind.BuildBinaryPlus), Nt(NonTerminal.EPrime) }),

            // 3. E' -> - T @BuildBinaryMinus E'  (kết hợp trái!)
            new(3, NonTerminal.EPrime,
                new[] { Tm(TokenType.MINUS), Nt(NonTerminal.T), Nt(NonTerminal.EPrime) },
                new[] { Tm(TokenType.MINUS), Nt(NonTerminal.T), Act(SemanticActionKind.BuildBinaryMinus), Nt(NonTerminal.EPrime) }),

            // 4. E' -> ε
            new(4, NonTerminal.EPrime, Array.Empty<StackItem>(), Array.Empty<StackItem>()),

            // 5. T -> U T'
            new(5, NonTerminal.T,
                new[] { Nt(NonTerminal.U), Nt(NonTerminal.TPrime) },
                new[] { Nt(NonTerminal.U), Nt(NonTerminal.TPrime) }),

            // 6. T' -> * U @BuildBinaryMul T'    (kết hợp trái!)
            new(6, NonTerminal.TPrime,
                new[] { Tm(TokenType.MUL), Nt(NonTerminal.U), Nt(NonTerminal.TPrime) },
                new[] { Tm(TokenType.MUL), Nt(NonTerminal.U), Act(SemanticActionKind.BuildBinaryMul), Nt(NonTerminal.TPrime) }),

            // 7. T' -> / U @BuildBinaryDiv T'    (kết hợp trái!)
            new(7, NonTerminal.TPrime,
                new[] { Tm(TokenType.DIV), Nt(NonTerminal.U), Nt(NonTerminal.TPrime) },
                new[] { Tm(TokenType.DIV), Nt(NonTerminal.U), Act(SemanticActionKind.BuildBinaryDiv), Nt(NonTerminal.TPrime) }),

            // 8. T' -> ε
            new(8, NonTerminal.TPrime, Array.Empty<StackItem>(), Array.Empty<StackItem>()),

            // 9. U -> - U @BuildUnaryMinus       (dấu âm một ngôi)
            new(9, NonTerminal.U,
                new[] { Tm(TokenType.MINUS), Nt(NonTerminal.U) },
                new[] { Tm(TokenType.MINUS), Nt(NonTerminal.U), Act(SemanticActionKind.BuildUnaryMinus) }),

            // 10. U -> P
            new(10, NonTerminal.U,
                new[] { Nt(NonTerminal.P) },
                new[] { Nt(NonTerminal.P) }),

            // 11. P -> A P'
            new(11, NonTerminal.P,
                new[] { Nt(NonTerminal.A), Nt(NonTerminal.PPrime) },
                new[] { Nt(NonTerminal.A), Nt(NonTerminal.PPrime) }),

            // 12. P' -> ^ U @BuildBinaryPow      (kết hợp phải! 2^3^2 = 2^(3^2), 2^-3 = 0.125)
            new(12, NonTerminal.PPrime,
                new[] { Tm(TokenType.POW), Nt(NonTerminal.U) },
                new[] { Tm(TokenType.POW), Nt(NonTerminal.U), Act(SemanticActionKind.BuildBinaryPow) }),

            // 13. P' -> ε
            new(13, NonTerminal.PPrime, Array.Empty<StackItem>(), Array.Empty<StackItem>()),

            // 14. A -> ( E )
            new(14, NonTerminal.A,
                new[] { Tm(TokenType.LPAREN), Nt(NonTerminal.E), Tm(TokenType.RPAREN) },
                new[] { Tm(TokenType.LPAREN), Nt(NonTerminal.E), Tm(TokenType.RPAREN) }),

            // 15. A -> num
            new(15, NonTerminal.A,
                new[] { Tm(TokenType.NUM) },
                new[] { Tm(TokenType.NUM) })
        };
    }

    /// <summary>
    /// Tính tập FIRST và tập biến sinh ε bằng thuật toán Lặp điểm bất động (Fixed-Point Iteration).
    /// </summary>
    private static (IReadOnlyDictionary<NonTerminal, IReadOnlySet<TokenType>>, IReadOnlySet<NonTerminal>)
        ComputeFirstSetsFixedPoint(IReadOnlyList<Production> productions)
    {
        var first = Enum.GetValues<NonTerminal>().ToDictionary(nt => nt, _ => new HashSet<TokenType>());
        var nullable = new HashSet<NonTerminal>();

        bool changed;
        do
        {
            changed = false;
            foreach (var prod in productions)
            {
                var lhs = prod.LeftHandSide;
                if (prod.IsEpsilon)
                {
                    if (nullable.Add(lhs))
                    {
                        changed = true;
                    }

                    continue;
                }

                var allPrefixNullable = true;
                foreach (var sym in prod.GrammarRhs)
                {
                    if (sym is TerminalItem t)
                    {
                        if (first[lhs].Add(t.Token))
                        {
                            changed = true;
                        }

                        allPrefixNullable = false;
                        break;
                    }

                    if (sym is NonTerminalItem nt)
                    {
                        foreach (var tok in first[nt.Symbol])
                        {
                            if (first[lhs].Add(tok))
                            {
                                changed = true;
                            }
                        }

                        if (!nullable.Contains(nt.Symbol))
                        {
                            allPrefixNullable = false;
                            break;
                        }
                    }
                }

                if (allPrefixNullable && nullable.Add(lhs))
                {
                    changed = true;
                }
            }
        } while (changed);

        var readOnlyFirst = first.ToDictionary(kv => kv.Key, kv => (IReadOnlySet<TokenType>)kv.Value);
        return (readOnlyFirst, nullable);
    }

    /// <summary>
    /// Tính tập FOLLOW bằng thuật toán Lặp điểm bất động (Fixed-Point Iteration).
    /// </summary>
    private static IReadOnlyDictionary<NonTerminal, IReadOnlySet<TokenType>> ComputeFollowSetsFixedPoint(
        IReadOnlyList<Production> productions,
        IReadOnlyDictionary<NonTerminal, IReadOnlySet<TokenType>> first,
        IReadOnlySet<NonTerminal> nullable)
    {
        var follow = Enum.GetValues<NonTerminal>().ToDictionary(nt => nt, _ => new HashSet<TokenType>());
        follow[NonTerminal.E].Add(TokenType.EOF);

        bool changed;
        do
        {
            changed = false;
            foreach (var prod in productions)
            {
                var rhs = prod.GrammarRhs;
                for (var i = 0; i < rhs.Count; i++)
                {
                    if (rhs[i] is not NonTerminalItem currentNt)
                    {
                        continue;
                    }

                    var suffixNullable = true;
                    for (var j = i + 1; j < rhs.Count; j++)
                    {
                        if (rhs[j] is TerminalItem term)
                        {
                            if (follow[currentNt.Symbol].Add(term.Token))
                            {
                                changed = true;
                            }

                            suffixNullable = false;
                            break;
                        }

                        if (rhs[j] is NonTerminalItem nextNt)
                        {
                            foreach (var tok in first[nextNt.Symbol])
                            {
                                if (follow[currentNt.Symbol].Add(tok))
                                {
                                    changed = true;
                                }
                            }

                            if (!nullable.Contains(nextNt.Symbol))
                            {
                                suffixNullable = false;
                                break;
                            }
                        }
                    }

                    if (suffixNullable)
                    {
                        foreach (var tok in follow[prod.LeftHandSide])
                        {
                            if (follow[currentNt.Symbol].Add(tok))
                            {
                                changed = true;
                            }
                        }
                    }
                }
            }
        } while (changed);

        return follow.ToDictionary(kv => kv.Key, kv => (IReadOnlySet<TokenType>)kv.Value);
    }

    /// <summary>
    /// Xây bảng phân tích LL(1) từ FIRST/FOLLOW; ném ngoại lệ nếu phát hiện bất kỳ xung đột nào (P4).
    /// </summary>
    private static IReadOnlyDictionary<(NonTerminal, TokenType), Production> BuildLL1Table(
        IReadOnlyList<Production> productions,
        IReadOnlyDictionary<NonTerminal, IReadOnlySet<TokenType>> first,
        IReadOnlySet<NonTerminal> nullable,
        IReadOnlyDictionary<NonTerminal, IReadOnlySet<TokenType>> follow)
    {
        var table = new Dictionary<(NonTerminal, TokenType), Production>();

        void AddEntry(NonTerminal nt, TokenType terminal, Production prod)
        {
            var key = (nt, terminal);
            if (table.TryGetValue(key, out var existing) && existing.Id != prod.Id)
            {
                throw new InvalidOperationException(
                    $"Xung đột bảng LL(1) tại ô T[{FormatNonTerminal(nt)}, {FormatToken(terminal)}]: '{existing.DisplayText}' vs '{prod.DisplayText}'.");
            }

            table[key] = prod;
        }

        foreach (var prod in productions)
        {
            var rhsFirst = new HashSet<TokenType>();
            var rhsNullable = true;

            foreach (var sym in prod.GrammarRhs)
            {
                if (sym is TerminalItem t)
                {
                    rhsFirst.Add(t.Token);
                    rhsNullable = false;
                    break;
                }

                if (sym is NonTerminalItem nt)
                {
                    rhsFirst.UnionWith(first[nt.Symbol]);
                    if (!nullable.Contains(nt.Symbol))
                    {
                        rhsNullable = false;
                        break;
                    }
                }
            }

            foreach (var terminal in rhsFirst)
            {
                AddEntry(prod.LeftHandSide, terminal, prod);
            }

            if (rhsNullable)
            {
                foreach (var terminal in follow[prod.LeftHandSide])
                {
                    AddEntry(prod.LeftHandSide, terminal, prod);
                }
            }
        }

        return table;
    }
}
