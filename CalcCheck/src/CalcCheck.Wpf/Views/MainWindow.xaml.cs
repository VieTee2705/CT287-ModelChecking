using System.Windows;
using System.Windows.Input;
using CalcCheck.Core.Automata;
using CalcCheck.Wpf.ViewModels;

namespace CalcCheck.Wpf.Views;

public partial class MainWindow : Window
{
    public MainWindow()
    {
        InitializeComponent();
    }

    private CalculatorViewModel? ViewModel => DataContext as CalculatorViewModel;

    private void Window_PreviewKeyDown(object sender, KeyEventArgs e)
    {
        var vm = ViewModel;
        if (vm is null)
        {
            return;
        }

        // Không chặn phím điều hướng khi người dùng đang mở ComboBox Preset
        if (Keyboard.FocusedElement is System.Windows.Controls.ComboBox or System.Windows.Controls.ComboBoxItem)
        {
            return;
        }

        var shift = (Keyboard.Modifiers & ModifierKeys.Shift) == ModifierKeys.Shift;
        bool handled = true;

        switch (e.Key)
        {
            // Số hàng trên (kèm kiểm tra Shift cho '(', ')', '^', '*')
            case Key.D0:
                if (shift) vm.SendEvent(InputEvent.RPAREN, ")");
                else vm.SendEvent(InputEvent.DIGIT, "0");
                break;
            case Key.D1:
                if (!shift) vm.SendEvent(InputEvent.DIGIT, "1"); else handled = false;
                break;
            case Key.D2:
                if (!shift) vm.SendEvent(InputEvent.DIGIT, "2"); else handled = false;
                break;
            case Key.D3:
                if (!shift) vm.SendEvent(InputEvent.DIGIT, "3"); else handled = false;
                break;
            case Key.D4:
                if (!shift) vm.SendEvent(InputEvent.DIGIT, "4"); else handled = false;
                break;
            case Key.D5:
                if (!shift) vm.SendEvent(InputEvent.DIGIT, "5"); else handled = false;
                break;
            case Key.D6:
                if (shift) vm.SendEvent(InputEvent.BIN_OP, "^");
                else vm.SendEvent(InputEvent.DIGIT, "6");
                break;
            case Key.D7:
                if (!shift) vm.SendEvent(InputEvent.DIGIT, "7"); else handled = false;
                break;
            case Key.D8:
                if (shift) vm.SendEvent(InputEvent.BIN_OP, "*");
                else vm.SendEvent(InputEvent.DIGIT, "8");
                break;
            case Key.D9:
                if (shift) vm.SendEvent(InputEvent.LPAREN, "(");
                else vm.SendEvent(InputEvent.DIGIT, "9");
                break;

            // Bàn phím số NumPad
            case >= Key.NumPad0 and <= Key.NumPad9:
                vm.SendEvent(InputEvent.DIGIT, ((int)(e.Key - Key.NumPad0)).ToString());
                break;
            case Key.Decimal or Key.OemPeriod:
                vm.SendEvent(InputEvent.DOT, ".");
                break;
            case Key.Add:
                vm.SendEvent(InputEvent.BIN_OP, "+");
                break;
            case Key.Subtract or Key.OemMinus:
                vm.SendEvent(InputEvent.MINUS, "-");
                break;
            case Key.Multiply:
                vm.SendEvent(InputEvent.BIN_OP, "*");
                break;
            case Key.Divide or Key.OemQuestion:
                if (!shift) vm.SendEvent(InputEvent.BIN_OP, "/"); else handled = false;
                break;
            case Key.OemPlus:
                if (shift) vm.SendEvent(InputEvent.BIN_OP, "+");
                else vm.SendEvent(InputEvent.EQUALS, "=");
                break;
            case Key.Enter:
                vm.SendEvent(InputEvent.EQUALS, "=");
                break;
            case Key.Back:
                vm.SendEvent(InputEvent.BACKSPACE, "⌫");
                break;
            case Key.Escape or Key.Delete:
                vm.SendEvent(InputEvent.CLEAR, "AC");
                break;
            default:
                handled = false;
                break;
        }

        if (handled)
        {
            e.Handled = true;
        }
    }
}
