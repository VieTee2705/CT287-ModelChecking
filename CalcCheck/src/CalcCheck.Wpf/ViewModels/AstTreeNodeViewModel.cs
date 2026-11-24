using System.Collections.ObjectModel;
using CalcCheck.Core.Evaluation;
using CalcCheck.Core.Parsing;

namespace CalcCheck.Wpf.ViewModels;

/// <summary>
/// ViewModel đại diện cho một nút trong cây AST hiển thị trên WPF TreeView.
/// </summary>
public sealed class AstTreeNodeViewModel
{
    public string Header { get; }
    public string ValueBadge { get; }
    public ObservableCollection<AstTreeNodeViewModel> Children { get; } = new();

    private AstTreeNodeViewModel(string header, string valueBadge)
    {
        Header = header;
        ValueBadge = valueBadge;
    }

    public static AstTreeNodeViewModel FromAst(AstNode node, IReadOnlyDictionary<AstNode, double> nodeValues)
    {
        var valText = nodeValues.TryGetValue(node, out var v)
            ? $"= {AstEvaluator.FormatNumber(v)}"
            : "(chưa định giá / lỗi)";

        var vm = new AstTreeNodeViewModel(node.Label, valText);

        switch (node)
        {
            case UnaryOpNode unary:
                vm.Children.Add(FromAst(unary.Operand, nodeValues));
                break;
            case BinaryOpNode binary:
                vm.Children.Add(FromAst(binary.Left, nodeValues));
                vm.Children.Add(FromAst(binary.Right, nodeValues));
                break;
        }

        return vm;
    }
}
