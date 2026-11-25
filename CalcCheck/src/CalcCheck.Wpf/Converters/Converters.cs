using System.Globalization;
using System.Windows;
using System.Windows.Data;
using System.Windows.Media;
using CalcCheck.Core.Automata;

namespace CalcCheck.Wpf.Converters;

public sealed class BoolToVisibilityConverter : IValueConverter
{
    public object Convert(object value, Type targetType, object parameter, CultureInfo culture) =>
        value is true ? Visibility.Visible : Visibility.Collapsed;

    public object ConvertBack(object value, Type targetType, object parameter, CultureInfo culture) =>
        value is Visibility.Visible;
}

public sealed class InverseBoolToVisibilityConverter : IValueConverter
{
    public object Convert(object value, Type targetType, object parameter, CultureInfo culture) =>
        value is true ? Visibility.Collapsed : Visibility.Visible;

    public object ConvertBack(object value, Type targetType, object parameter, CultureInfo culture) =>
        value is Visibility.Collapsed;
}

public sealed class StringNotEmptyToVisibilityConverter : IValueConverter
{
    public object Convert(object value, Type targetType, object parameter, CultureInfo culture) =>
        value is string s && !string.IsNullOrWhiteSpace(s) ? Visibility.Visible : Visibility.Collapsed;

    public object ConvertBack(object value, Type targetType, object parameter, CultureInfo culture) =>
        throw new NotSupportedException();
}

public sealed class UiStateToBrushConverter : IValueConverter
{
    public object Convert(object value, Type targetType, object parameter, CultureInfo culture)
    {
        if (value is not UiState state)
        {
            return new SolidColorBrush(Color.FromRgb(100, 116, 139));
        }

        return state switch
        {
            UiState.S0_INIT => new SolidColorBrush(Color.FromRgb(100, 116, 139)),
            UiState.S1_NUM_INT => new SolidColorBrush(Color.FromRgb(0, 103, 192)),
            UiState.S2_NUM_DEC => new SolidColorBrush(Color.FromRgb(2, 132, 199)),
            UiState.S3_OP => new SolidColorBrush(Color.FromRgb(124, 58, 237)),
            UiState.S4_OPEN_PAREN => new SolidColorBrush(Color.FromRgb(217, 119, 6)),
            UiState.S5_CLOSE_PAREN => new SolidColorBrush(Color.FromRgb(180, 83, 9)),
            UiState.S6_RESULT => new SolidColorBrush(Color.FromRgb(16, 124, 65)),
            UiState.S7_ERROR => new SolidColorBrush(Color.FromRgb(196, 43, 28)),
            _ => new SolidColorBrush(Color.FromRgb(100, 116, 139))
        };
    }

    public object ConvertBack(object value, Type targetType, object parameter, CultureInfo culture) =>
        throw new NotSupportedException();
}
